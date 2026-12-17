/* Hebrew stays the source language; translate visible storefront text, without changing cart IDs, colors or order data. */
(() => {
  const english = {
  "משחק":"Game", "משחק הנחות":"Discount game", "הנחת אתגר המגדל":"Tower challenge discount", "הנחת המשחק הופעלה! קוד זכייה תקף להזמנה אחת.":"Game discount applied! Coupon valid for one order.", "קופון משחק זמין בקנייה של ₪75 לפחות.":"Game coupon available on purchases of ₪75 or more.",
  "דלג למוצרים": "Skip to products",
  "15 ₪ הנחה": "₪15 off",
  "בקניית 4 מוצרים ומעלה": "When buying 4 or more products",
  "עבור לחיפוש": "Go to search",
  "חיפוש": "Search",
  "פתח סל": "Open cart",
  "סל קניות": "Shopping cart",
  "מוצרי תלת־ממד": "3D printed products",
  "עיצוב • איכות • שימושיות": "Design • Quality • Practicality",
  "בעיצוב ייחודי": "Uniquely designed",
  "בחרו מתוך קולקציה מוכנה של מוצרים שימושיים, מתנות ופריטי דקורציה.": "Explore our collection of practical products, gifts and home decor.",
  "לכל המוצרים": "Browse all products",
  "מוצרים אמיתיים מהקטלוג": "Products from our catalog",
  "סט מגש בעיצוב לבית": "Home decor tray set",
  "סט מגש": "Tray set",
  "עציץ מעוצב": "Ribbed planter",
  "קונוס ספירלה": "Spiral cone",
  "חיית שולחן מגניבה": "Cool desk animal",
  "חיית שולחן": "Desk animal",
  "ביצת הפתעה עם משחק מגניב בתוכה": "Surprise egg with a toy inside",
  "חיפוש מוצר...": "Search products...",
  "חיפוש מוצרים": "Search products",
  "סינון קטגוריות": "Filter categories",
  "הקולקציה שלנו": "Our collection",
  "מוצרים נבחרים": "Featured products",
  "לא מצאנו מוצר מתאים. נסו חיפוש אחר.": "No matching product found. Try another search.",
  "איך עובדת הדפסה בתלת־ממד?": "How does 3D printing work?",
  "מדפסת תלת־ממד מחממת חומר פלסטי ומדפיסה אותו שכבה אחר שכבה, עד שנוצר מוצר שלם.": "A 3D printer heats plastic and builds up the object one layer at a time.",
  "סרטון להמחשה ·": "Demonstration video ·",
  "סרטון קצר המדגים הדפסה בתלת־ממד": "Short 3D printing demonstration",
  "הדפדפן אינו תומך בנגן וידאו.": "Your browser does not support video.",
  "צפו בסרטון": "Watch the video",
  "מידע שימושי": "Useful information",
  "שאלות ותשובות": "Frequently asked questions",
  "תשובות מהירות לשאלות נפוצות לפני ההזמנה.": "Quick answers to common questions before ordering.",
  "איך מבצעים הזמנה?": "How do I place an order?",
  "בוחרים מוצר, צבע וכמות, מוסיפים לסל ולבסוף שולחים את ההזמנה דרך WhatsApp.": "Choose a product, color and quantity, add it to your cart, then send the order via WhatsApp.",
  "אילו צבעים זמינים?": "Which colors are available?",
  "הצבעים הזמינים משתנים ממוצר למוצר. אפשר לראות אותם בחלון המוצר לפני ההוספה לסל.": "Available colors vary by product. Check the options before adding to your cart.",
  "אפשר להזמין כמה מוצרים יחד?": "Can I order multiple products together?",
  "כן. אפשר להוסיף כמה מוצרים וכמויות שונות לסל ולשלוח את הכול יחד בהזמנה אחת.": "Yes. Add different products and quantities to your cart and send them as one order.",
  "איך אפשר לשאול שאלה על מוצר?": "How can I ask about a product?",
  "אפשר לפנות אלינו ישירות ב־WhatsApp ולכתוב את שם המוצר ואת השאלה בצורה מפורטת.": "Contact us on WhatsApp with the product name and your question.",
  "איך בוחרים כמות?": "How do I select a quantity?",
  "בחלון המוצר אפשר להגדיל או להקטין את הכמות לפני ההוספה לסל.": "Use the quantity controls on the product page before adding to your cart.",
  "איך יוצרים קשר לגבי ההזמנה?": "How can I contact you about my order?",
  "אחרי שבוחרים את המוצרים בסל, לוחצים על “שליחת ההזמנה ב־WhatsApp” וממשיכים משם.": "After selecting products in your cart, choose the WhatsApp order option to continue.",
  "סגור": "Close",
  "בחרו צבע": "Choose a color",
  "בחירת צבע": "Choose a color",
  "כמות": "Quantity",
  "בחירת כמות": "Select quantity",
  "הפחת כמות": "Decrease quantity",
  "הגדל כמות": "Increase quantity",
  "הוספה לסל": "Add to cart",
  "סל מוצרים": "Shopping cart",
  "הבחירה שלי": "Your cart",
  "סגור סל": "Close cart",
  "מחיר לפני הנחה": "Price before discount",
  "הנחה": "Discount",
  "סה״כ עלות המוצרים": "Products total",
  "המשך לפרטי לקוח": "Continue to customer details",
  "שליחה ב־WhatsApp": "Send via WhatsApp",
  "ניקוי הסל": "Clear cart",
  "שלבי הזמנה": "Order steps",
  "פרטים": "Details",
  "תשלום": "Payment",
  "אישור": "Confirmation",
  "כמעט סיימנו": "Almost finished",
  "פרטי הלקוח": "Customer details",
  "מלאו את הפרטים כדי שנוכל להכין את ההזמנה ולהמשיך לתשלום.": "Enter your details to prepare your order and continue to payment.",
  "שם מלא": "Full name",
  "טלפון": "Phone",
  "עיר": "City",
  "כתובת": "Address",
  "איך תרצו לקבל את ההזמנה?": "How would you like to receive your order?",
  "משלוח": "Delivery",
  "איסוף עצמי": "Pickup",
  "הערות להזמנה": "Order notes",
  "אפשר לכתוב כאן הערה נוספת": "Add a note here",
  "סה״כ מוצרים": "Products total",
  "הנחת 4 מוצרים ומעלה": "Discount for 4+ products",
  "סה״כ לתשלום": "Total to pay",
  "משלוח: ₪30. באיסוף עצמי אין דמי משלוח.": "Delivery: ₪30. Pickup is free.",
  "המשך לתשלום": "Continue to payment",
  "בדקו את פרטי ההזמנה לפני התשלום.": "Review your order details before payment.",
  "סיכום ההזמנה": "Order summary",
  "אמצעי תשלום": "Payment methods",
  "PayPal או כרטיס אשראי, בהתאם לזמינות": "PayPal or credit card, subject to availability",
  "בקרוב": "Coming soon",
  "לתשלום באמצעות PayPal": "Pay using PayPal",
  "תשלום מקוון עדיין לא זמין. אפשר לתאם תשלום והזמנה בטלפון.": "Online payment is not available yet. Contact us by phone to arrange payment and your order.",
  "תשלום בתיאום טלפוני": "Arrange payment by phone",
  "התקשרו עכשיו": "Call now",
  "הצגת סיכום ההזמנה": "View order summary",
  "חזרה לפרטים": "Back to details",
  "סיכום": "Summary",
  "פרטי ההזמנה": "Order details",
  "לא בוצע תשלום ולא נשלחה הזמנה. להשלמת התשלום ולאישור סופי, יש ליצור קשר בטלפון": "No payment has been made and no order has been sent. To arrange payment and confirm your order, call",
  "סיום": "Done",
  "ניווט מהיר": "Quick navigation",
  "בית": "Home",
  "מוצרים": "Products",
  "מידע על החנות": "Store information",
  "אודות": "About us",
  "חנות למוצרי תלת־ממד בעיצוב ייחודי לבית, למתנות וליום־יום. תוכלו לבחור את המוצרים והצבעים שמתאימים לכם ולהזמין בקלות.": "A shop for uniquely designed 3D printed home decor, gifts and everyday items. Choose the products and colors that suit you and order easily.",
  "קישורים שימושיים": "Useful links",
  "כל המוצרים": "All products",
  "משלוחים ואיסוף עצמי": "Delivery and pickup",
  "יצירת קשר": "Contact us",
  "לשאלות בנוגע למוצרים ולהזמנות:": "Questions about products or orders?",
  "שלחו הודעה ב־WhatsApp": "Message us on WhatsApp",
  "התקשרו אלינו": "Call us",
  "משלוח: ₪30. איסוף עצמי ללא תשלום.": "Delivery: ₪30. Free pickup.",
  "שפת האתר": "Website language",
  "בחירת שפה": "Choose language",
  "הכל": "All",
  "דקורציה": "Decor",
  "ילדים": "Kids",
  "לפרטים": "View details",
  "מחיר לא הוגדר": "Price not set",
  "יש לעדכן מחיר": "Price must be updated",
  "שחור": "Black",
  "לבן": "White",
  "ורוד": "Pink",
  "כחול": "Blue",
  "ירוק זית": "Olive green",
  "ורוד כהה": "Dark pink",
  "שמנת": "Cream",
  "זית": "Olive",
  "צהוב": "Yellow",
  "קשת": "Rainbow",
  "משלוח לכתובת": "Delivery to address",
  "ללא דמי משלוח": "No delivery fee",
  "דמי משלוח": "Delivery fee",
  "פרטי לקוח": "Customer details",
  "סה״כ להזמנה": "Order total",
  "ההנחה הופעלה! חסכתם ₪15": "Discount applied! You saved ₪15",
  "הסל עדיין ריק. בחרו מוצרים שמעניינים אתכם.": "Your cart is empty. Choose products you like.",
  "צבע שנבחר:": "Selected color:",
  "סט דקורטיבי לבית הכולל מגש ופריטי עיצוב במראה מודרני.": "A decorative home set featuring a tray and modern decor items.",
  "עציץ מודפס בתלת־ממד עם טקסטורה אנכית בעיצוב נקי לבית.": "A 3D printed planter with vertical ribbed texture and a clean design.",
  "קונוס ספירלה מודפס בתלת־ממד בעיצוב דקורטיבי.": "A decorative 3D printed spiral cone.",
  "חיית שולחן דקורטיבית מודפסת בתלת־ממד.": "A decorative 3D printed desk animal.",
  "ביצת הפתעה מודפסת בתלת־ממד עם משחק מגניב בתוכה, כיפית לפתיחה ולמשחק.": "A 3D printed surprise egg with a fun toy inside, ready to open and play.",
  "מוצרי תלת־ממד מוכנים לבחירה והזמנה.": "3D printed products ready to order.",
  "3D Print Studio | הדפסות תלת־ממד": "3D Print Studio | 3D Printing"
};
  function translate(value) {
    const s = String(value || "");
    const key = s.trim();
    if (!key) return s;
    let translated = english[key];
    if (translated === undefined) {
      let m;
      if ((m=key.match(/^(\d+) מוצרים$/))) translated = m[1] + (m[1]==="1" ? " product" : " products");
      else if ((m=key.match(/^פתח פרטים על (.+)$/))) translated = "View details for " + translate(m[1]);
      else if ((m=key.match(/^פתח (.+)$/))) translated = "View " + translate(m[1]);
      else if ((m=key.match(/^הסר (.+)$/))) translated = "Remove " + translate(m[1]);
      else if ((m=key.match(/^(.+) בצבע (.+)$/))) translated = translate(m[1]) + " in " + translate(m[2]);
      else if ((m=key.match(/^(.+) · כמות (\d+)$/))) translated = translate(m[1]) + " · Quantity " + m[2];
      else if ((m=key.match(/^כמות (\d+)$/))) translated = "Quantity " + m[1];
      else if ((m=key.match(/^הוסיפו עוד (יחידה אחת|\d+ יחידות) וקבלו ₪15 הנחה$/))) translated = "Add " + (m[1]==="יחידה אחת"?"1 more item":m[1].split(" ")[0]+" more items") + " to get ₪15 off";
    }
    return translated === undefined ? s : s.replace(key, () => translated);
  }
  window.shopTranslate = translate;
  let language = new URLSearchParams(location.search).get("lang");
  try {
    if (language === "en" || language === "he") localStorage.setItem("3d-shop-language", language);
    else language = localStorage.getItem("3d-shop-language");
  } catch {}
  if (language !== "en") language = "he";
  document.documentElement.lang = language;
  document.documentElement.dir = language === "en" ? "ltr" : "rtl";
  document.querySelectorAll("[data-site-language]").forEach(a => {
    if (a.dataset.siteLanguage === language) a.setAttribute("aria-current","true");
    else a.removeAttribute("aria-current");
  });
  if (language !== "en") return;
  const attrs = ["aria-label","alt","placeholder","title"];
  const skipped = "script,style,textarea,[data-no-translate]";
  function updateAttr(el, attr) {
    if (!el.hasAttribute(attr) || el.closest("script,style,[data-no-translate]")) return;
    const v=el.getAttribute(attr), t=translate(v);
    if (v!==t) el.setAttribute(attr,t);
  }
  function updateText(node) {
    if (!node.parentElement || node.parentElement.closest(skipped)) return;
    const t=translate(node.nodeValue);
    if (node.nodeValue!==t) node.nodeValue=t;
  }
  function update(node) {
    if (node.nodeType===Node.TEXT_NODE) { updateText(node); return; }
    if (node.nodeType!==Node.ELEMENT_NODE || node.closest(skipped)) return;
    attrs.forEach(attr=>updateAttr(node,attr));
    node.querySelectorAll("[aria-label],[alt],[placeholder],[title]").forEach(el=>attrs.forEach(attr=>updateAttr(el,attr)));
    const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
    for (let text=walker.nextNode();text;text=walker.nextNode()) updateText(text);
  }
  document.addEventListener("DOMContentLoaded", () => {
    update(document.body);
    document.title=translate(document.title);
    const desc=document.querySelector('meta[name="description"]');
    if(desc) desc.content=translate(desc.content);
    const observer=new MutationObserver(records => {
      observer.disconnect();
      for(const r of records) {
        if (r.type==="characterData") updateText(r.target);
        else if (r.type==="attributes") updateAttr(r.target,r.attributeName);
        else for (const node of r.addedNodes) update(node);
      }
      observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
    });
    observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:attrs});
  });
})();
