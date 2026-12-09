import json
import os
import re
from pathlib import Path

bundle_id = os.environ.get('IOS_BUNDLE_ID', '')
build_number = os.environ.get('IOS_BUILD_NUMBER', '')
if not re.fullmatch(r'[A-Za-z][A-Za-z0-9-]*(?:\.[A-Za-z0-9][A-Za-z0-9-]*){2,}', bundle_id):
    raise SystemExit('Set IOS_BUNDLE_ID to the identifier registered for this app in Apple Developer.')
if not re.fullmatch(r'[1-9][0-9]{0,8}', build_number):
    raise SystemExit('Set IOS_BUILD_NUMBER to a positive, previously unused build number (max. 9 digits).')
config = Path('capacitor.config.json')
cap = json.loads(config.read_text())
cap['appId'] = bundle_id
config.write_text(json.dumps(cap, indent=2, ensure_ascii=False) + '\n')

pbx = Path('ios/App/App.xcodeproj/project.pbxproj')
data = pbx.read_text()
for key, value in (('PRODUCT_BUNDLE_IDENTIFIER', bundle_id), ('CURRENT_PROJECT_VERSION', build_number)):
    data, found = re.subn(rf'(\b{key}\s*=\s*)[^;]+;', lambda m: m[1] + value + ';', data)
    if found != 2:
        raise SystemExit(f'Expected two target values for {key}; found {found}.')
pbx.write_text(data)
