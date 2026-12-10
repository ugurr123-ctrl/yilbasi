type Localized = { title:string; description:string; cards:readonly string[] };
export const packs: ReadonlyArray<{en:Localized;tr:Localized}> = [
  {
    en: { title:'The After-Dinner Deck', description:'A 12-card round for the family table.', cards:[
      'Invent a holiday that lasts exactly ten minutes. What does everyone have to do?',
      'If your childhood kitchen had a soundtrack, what sound would open it?',
      'What tiny thing made someone’s day better this year?',
      'Describe your perfect snow day in three words. Let the table guess why.',
      'What would you put in a care package sent to yourself five years ago?',
      'Give the best snack on this table a dramatic award title.',
      'What ordinary object at home would your future self keep as a souvenir?',
      'Who taught you something they probably don’t remember teaching you?',
      'A neighbor drops off a mystery parcel with a friendly note. What do you hope is inside?',
      'What would you rename the last week of December if you could?',
      'Choose one small tradition to start. How could someone join in under a minute?',
      'Which moment from tonight would you choose for a one-photo time capsule?'
    ] },
    tr: { title:'Yemekten Sonra', description:'Aile sofrasına özel 12 kartlık bir tur.', cards:[
      'Tam on dakika süren bir bayram uydur. O sürede herkes ne yapmalı?',
      'Çocukluğunun mutfağına bir film müziği yapılsa hangi sesle açılırdı?',
      'Bu yıl hangi küçük davranış birinin gününü güzelleştirdi?',
      'Mükemmel bir kar gününü üç kelimeyle anlat. Nedenini masadakiler tahmin etsin.',
      'Beş yıl önceki kendine göndereceğin destek paketine ne koyardın?',
      'Bu masadaki en iyi atıştırmalığa gösterişli bir ödül adı ver.',
      'Evdeki hangi sıradan eşyayı gelecekte hatıra diye saklardın?',
      'Sana bir şey öğreten ama bunu muhtemelen hatırlamayan kişi kim?',
      'Komşu kapıya nazik bir not ve gizemli bir paket bıraktı. İçinden ne çıkmasını isterdin?',
      'Aralık ayının son haftasına yeni bir ad versen ne olurdu?',
      'Küçük bir gelenek başlat. Başka biri buna bir dakikada nasıl katılabilir?',
      'Bu geceden tek fotoğraflık bir zaman kapsülüne hangi anı koyardın?'
    ] }
  },
  {
    en: { title:'Midnight Plot Twist', description:'12 playful story starters for friends.', cards:[
      'The clock skips midnight and lands at 11:59 again. What do you do differently this time?',
      'Your group finds a door marked “five minutes from now.” Who opens it, and what’s inside?',
      'Invent a surprisingly formal apology letter from a snowman.',
      'Every party needs a ridiculous secret handshake. Describe yours in three moves.',
      'The DJ can only play sounds from your kitchen. What do you request first?',
      'If each guest were a movie credit tonight, what would your job title be?',
      'A midnight countdown is replaced by a countdown to something completely different. What is it?',
      'Give a weather report for this room without mentioning the actual weather.',
      'Your future self leaves one voicemail. It only contains a sound. What is it?',
      'Choose an everyday object to become the group mascot and introduce it like a celebrity.',
      'A holiday movie has no villain, except one very inconvenient object. Pick it and tell us why.',
      'End this round by making up a tiny, believable headline about tonight.'
    ] },
    tr: { title:'Gece Yarısı Sürprizi', description:'Arkadaşlarla 12 eğlenceli hikâye başlangıcı.', cards:[
      'Saat gece yarısını atladı ve yeniden 23.59 oldu. Bu kez neyi farklı yaparsın?',
      'Grup “beş dakika sonrası” yazan bir kapı buldu. Kim açar, içeride ne var?',
      'Bir kardan adamın ağzından şaşırtıcı derecede resmi bir özür mektubu uydur.',
      'Her partinin saçma bir gizli selamlaşmaya ihtiyacı var. Seninkini üç hamlede anlat.',
      'DJ sadece mutfaktaki sesleri çalabiliyor. İlk isteğin ne?',
      'Bu gece herkes film jeneriğinde yer alsa senin görev unvanın ne olurdu?',
      'Yılbaşı geri sayımının yerini bambaşka bir şey için yapılan geri sayım aldı. Ne için?',
      'Gerçek hava durumundan bahsetmeden bu odanın hava tahminini sun.',
      'Gelecekteki sen bir sesli mesaj bıraktı. İçinde kelime yok, tek ses var. Nedir?',
      'Sıradan bir eşyayı grubun maskotu seç ve bir ünlüymüş gibi tanıt.',
      'Bir yılbaşı filminin kötü karakteri yok, ama bir eşya herkese zorluk çıkarıyor. Hangisi ve neden?',
      'Bu turu, bu geceyle ilgili kısa ve inanılır bir gazete manşeti uydurarak bitir.'
    ] }
  }
];
