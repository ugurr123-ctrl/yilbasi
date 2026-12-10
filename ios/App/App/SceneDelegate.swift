import UIKit
import Capacitor
import StoreKit

class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }

        window = UIWindow(windowScene: windowScene)
        window?.rootViewController = ChristmasBridgeViewController()
        window?.makeKeyAndVisible()

        SceneDelegateProxy.shared.scene(scene, willConnectTo: session, options: connectionOptions)
    }

    func scene(_ scene: UIScene, openURLContexts URLContexts: Set<UIOpenURLContext>) {
        SceneDelegateProxy.shared.scene(scene, openURLContexts: URLContexts)
    }

    func scene(_ scene: UIScene, continue userActivity: NSUserActivity) {
        SceneDelegateProxy.shared.scene(scene, continue: userActivity)
    }
}

final class ChristmasBridgeViewController: CAPBridgeViewController {
    override func capacitorDidLoad() {
        bridge?.registerPluginInstance(ChristmasPremiumPlugin())
    }
}

@objc(ChristmasPremiumPlugin)
final class ChristmasPremiumPlugin: CAPPlugin, CAPBridgedPlugin {
    let identifier = "ChristmasPremiumPlugin"
    let jsName = "ChristmasPremium"
    let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "getStatus", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "getProducts", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "manage", returnType: CAPPluginReturnPromise)
    ]

    private var updates: Task<Void, Never>?
    private var storefrontUpdates: Task<Void, Never>?
    @MainActor private var actionInFlight = false
    private var productIDs: [String: String] {
        guard let entries = Bundle.main.object(forInfoDictionaryKey: "ChristmasPremiumProductIDs") as? [String: String],
              let monthly = entries["monthly"], !monthly.isEmpty,
              let annual = entries["annual"], !annual.isEmpty, annual != monthly else { return [:] }
        return ["monthly": monthly, "annual": annual]
    }

    override func load() {
        updates = Task { @MainActor [weak self] in
            for await change in Transaction.updates {
                guard let self else { return }
                guard case .verified(let tx) = change, self.productIDs.values.contains(tx.productID) else { continue }
                await self.publishStatus()
                await tx.finish()
            }
        }
        storefrontUpdates = Task { @MainActor [weak self] in
            for await _ in Storefront.updates {
                guard let self else { return }
                self.notifyListeners("storefrontChanged", data: [:])
            }
        }
    }

    deinit {
        updates?.cancel()
        storefrontUpdates?.cancel()
    }

    @MainActor private func entitlement() async -> Bool {
        let ids = productIDs.values
        for await result in Transaction.currentEntitlements {
            // StoreKit's currentEntitlements already excludes expired subscriptions and
            // includes verified billing grace periods. Do not filter by expirationDate here.
            if case .verified(let tx) = result, ids.contains(tx.productID),
               tx.productType == .autoRenewable, tx.revocationDate == nil, !tx.isUpgraded {
                return true
            }
        }
        return false
    }

    @MainActor private func publishStatus() async {
        notifyListeners("statusChanged", data: ["active": await entitlement()])
    }

    @objc func getStatus(_ call: CAPPluginCall) {
        Task { @MainActor in
            call.resolve(["active": await entitlement(), "configured": !productIDs.isEmpty])
        }
    }

    @MainActor private func matches(_ product: Product, kind: String) -> Bool {
        guard product.type == .autoRenewable, let period = product.subscription?.subscriptionPeriod,
              period.value == 1 else { return false }
        return (kind == "monthly" && period.unit == .month) || (kind == "annual" && period.unit == .year)
    }

    @objc func getProducts(_ call: CAPPluginCall) {
        Task { @MainActor in
            do {
                let ids = productIDs
                let products = try await Product.products(for: Array(ids.values))
                let monthly = products.first { $0.id == ids["monthly"] && matches($0, kind: "monthly") }
                let annual = products.first { $0.id == ids["annual"] && matches($0, kind: "annual") }
                let plans: [[String: Any]] = [("annual", annual), ("monthly", monthly)].compactMap { entry in
                    guard let product = entry.1 else { return nil }
                    return ["kind": entry.0, "displayPrice": product.displayPrice]
                }
                var annualBetterValue = false
                if let monthly, let annual, monthly.price > 0, annual.price > 0,
                   monthly.priceFormatStyle.currencyCode == annual.priceFormatStyle.currencyCode {
                    annualBetterValue = annual.price < monthly.price * 12
                }
                call.resolve(["plans": plans, "annualBetterValue": annualBetterValue])
            } catch {
                call.reject("Could not load App Store products.", "PRODUCTS")
            }
        }
    }

    @objc func purchase(_ call: CAPPluginCall) {
        Task { @MainActor in
            guard !actionInFlight else { call.reject("A store action is already in progress.", "BUSY"); return }
            guard let kind = call.getString("kind"), let id = productIDs[kind] else {
                call.reject("This subscription is unavailable.", "UNAVAILABLE"); return
            }
            actionInFlight = true
            defer { actionInFlight = false }
            do {
                if await entitlement() {
                    call.resolve(["result": "purchased", "active": true])
                    return
                }
                guard let product = try await Product.products(for: [id]).first, matches(product, kind: kind) else {
                    call.reject("This subscription is unavailable.", "UNAVAILABLE"); return
                }
                switch try await product.purchase() {
                case .success(.verified(let tx)):
                    guard tx.productID == id, tx.productType == .autoRenewable else {
                        call.reject("Purchase could not be verified.", "UNVERIFIED"); return
                    }
                    let active = await entitlement()
                    await tx.finish()
                    notifyListeners("statusChanged", data: ["active": active])
                    call.resolve(["result": "purchased", "active": active])
                case .success(.unverified):
                    call.reject("Purchase could not be verified.", "UNVERIFIED")
                case .userCancelled:
                    call.resolve(["result": "cancelled", "active": await entitlement()])
                case .pending:
                    call.resolve(["result": "pending", "active": await entitlement()])
                @unknown default:
                    call.reject("Cannot complete this purchase.", "UNKNOWN")
                }
            } catch {
                call.reject("Could not complete an App Store purchase.", "PURCHASE")
            }
        }
    }

    @objc func restore(_ call: CAPPluginCall) {
        Task { @MainActor in
            guard !actionInFlight else { call.reject("A store action is already in progress.", "BUSY"); return }
            actionInFlight = true
            defer { actionInFlight = false }
            do {
                try await AppStore.sync() // Only as an explicit user action.
                let active = await entitlement()
                notifyListeners("statusChanged", data: ["active": active])
                call.resolve(["active": active])
            } catch {
                call.reject("Could not restore App Store purchases.", "RESTORE")
            }
        }
    }

    @objc func manage(_ call: CAPPluginCall) {
        Task { @MainActor in
            guard !actionInFlight else { call.reject("A store action is already in progress.", "BUSY"); return }
            guard let scene = bridge?.viewController?.view.window?.windowScene else {
                call.reject("Subscription settings could not be opened.", "NO_SCENE"); return
            }
            actionInFlight = true
            defer { actionInFlight = false }
            do {
                try await AppStore.showManageSubscriptions(in: scene)
                call.resolve(["active": await entitlement()])
            } catch {
                call.reject("Subscription settings could not be opened.", "MANAGE")
            }
        }
    }
}
