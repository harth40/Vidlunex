"use strict";

// One edition pairs a downloadable wallpaper with the browser theme that uses it.
const editions = [
{"art":"teddy-tale","id":"teddy-tale","imageName":"حكاية الدب","themeName":"حكاية الدب","group":"خيال","tone":"light","alt":"دب يقرأ في حديقة كوخ، مع كتان مطرّز وأيقونات زيتونية.","colors":["#e7dec8","#fff4db","#7a8850","#49301a"],"extension":"png","collection":"legends","motif":"stitches","radius":28,"stroke":1.7,"weight":1.75,"words":"حكاية الدب خيال أسطوري ثيم فخم teddy-tale","themeCopy":"دب يقرأ في حديقة كوخ، مع كتان مطرّز وأيقونات زيتونية."},
  {
    art:"orbit", id:"midad", imageName:"مدار زحل", themeName:"مداد", group:"الفضاء", tone:"dark",
    alt:"حلقات كوكب فضي فوق حافة قمر معتم في الفضاء الأزرق", colors:["#0a1425","#13253d","#7195bc","#f1f5ff"],
    radius:12, stroke:1.5, weight:1.46, words:"زحل كوكب حلقات فلك فضاء أزرق نجوم", themeCopy:"خلفية المدار مع شريط كحلي وأزرار فضية محددة الحواف."
  },
  {
    art:"dunes", id:"paper", imageName:"آخر الضوء", themeName:"ورق", group:"الطبيعة", tone:"light",
    alt:"حواف كثبان رملية مضاءة بضوء الغروب الذهبي", colors:["#eee4d2","#f7f0e4","#ab7959","#3c2b22"],
    radius:10, stroke:1.5, weight:1.16, words:"غروب رمل صحراء كثبان ذهبي برتقالي", themeCopy:"دفء الصحراء مع سطح عاجي ونص بني داكن."
  },
  {
    art:"aurora", id:"polar", imageName:"شفق البحيرة", themeName:"ليل قطبي", group:"الطبيعة", tone:"dark",
    alt:"شفق فيروزي ينعكس على بحيرة جبلية بين أشجار الصنوبر", colors:["#081c2b","#103848","#6bc7be","#dcfff9"],
    radius:22, stroke:1.65, weight:1.35, words:"شفق قطبي بحيرة أخضر فيروزي ليل طبيعة", themeCopy:"شفق أخضر مع شريط بترولي وأزرار مستديرة بلون الجليد."
  },
  {
    art:"tide", id:"deep-blue", imageName:"مدّ أزرق", themeName:"أزرق عميق", group:"الطبيعة", tone:"dark",
    alt:"موجة زرقاء مضيئة يلتف طرفها الفضي فوق سطح البحر", colors:["#061c31","#0f3452","#42a8d0","#d4f5ff"],
    radius:18, stroke:1.8, weight:1.21, words:"موج محيط ماء بحر أزرق فيروزي", themeCopy:"موجة تحت ضوء القمر مع أزرار سماوية وشريط أزرق عميق."
  },
  {
    art:"silk", id:"rounded", imageName:"حرير بنفسجي", themeName:"بنفسج ناعم", group:"تجريدي", tone:"dark",
    alt:"طيّات ساتان بنفسجي بإضاءة ليلكية وظلال داكنة", colors:["#21172e","#382543","#b994d2","#faeaff"],
    radius:26, stroke:2, weight:1.32, words:"تجريد حرير بنفسجي وردي ناعم أيقونات ناعمة", themeCopy:"طيات الحرير مع تبويبات بنفسجية وحواف دائرية ناعمة."
  },
  {
    art:"mist", id:"outline", imageName:"غابة الضباب", themeName:"رسم خطّي", group:"الطبيعة", tone:"light",
    alt:"طبقات من أشجار الصنوبر بينها ضباب فضي وضوء فجر هادئ", colors:["#dce5dc","#edf2e9","#7c9587","#20392d"],
    radius:8, stroke:1.25, weight:1.38, words:"غابة ضباب أخضر أشجار صنوبر فاتح", themeCopy:"غابة ضبابية مع شريط فاتح وأيقونات بخط رفيع."
  }
];

const appearances = editions.flatMap(edition => [
  {...edition, id:"wall-" + edition.art, kind:"wallpaper", name:edition.imageName},
  {...edition, kind:"theme", name:edition.themeName}
]);

if (typeof module !== "undefined" && module.exports) module.exports = editions;
