# שמירת הערות — Google Apps Script

העמוד ב-GitHub Pages הוא קובץ סטטי ולא יכול לכתוב לגיליון לבד. `Code.gs` הוא Web app שמקבל את ההערה ומעדכן את התא **הערה** בשורה של אותו פרויקט (התאמה לפי **מזהה**) בלשונית **פרויקטים**.

גיליון: `1QiDd-toLJBrmb_LSocCzJDHyIijwoGsjXr6HrHpbazk`

עד שהכתובת לא הודבקה ב-`NOTES_ENDPOINT`, העמוד מציג את ההערה ומקשר לגיליון, עם הודעה שהשמירה עדיין לא מחוברת.

## פריסה (Deploy)

1. פתחו את הגיליון: https://docs.google.com/spreadsheets/d/1QiDd-toLJBrmb_LSocCzJDHyIijwoGsjXr6HrHpbazk/edit
2. **Extensions → Apps Script**.
3. מחקו את תוכן `Code.gs` והדביקו את `apps-script/Code.gs` מהריפו. שמרו (Ctrl+S). שם מתאים לפרויקט: `Windil notes`.
4. **Deploy → New deployment**.
5. ליד **Select type** לחצו על גלגל השיניים ובחרו **Web app**.
6. הגדירו:
   - **Execute as:** Me
   - **Who has access:** Anyone
7. **Deploy**, ואשרו את ההרשאות. הסקריפט רץ כבעל הגיליון וצריך הרשאת עריכה.
8. העתיקו את כתובת ה-Web app. היא נגמרת ב-`/exec` (לא `/dev`).
9. ב-`index.html` הדביקו אותה בקבוע היחיד:

```javascript
const NOTES_ENDPOINT = 'https://script.google.com/macros/s/….…/exec';
```

10. עדכנו את האתר (commit לענף ש-GitHub Pages מפרסם).

בדיקה: פתחו את כתובת ה-`/exec` בדפדפן. צריך להופיע:

```json
{"ok":true,"service":"windil-gantt-notes"}
```

אחר כך רעננו את גאנט, ערכו הערה ולחצו **שמירה**. אמורה להופיע «ההערה נשמרה», והתא בגיליון מתעדכן.

סקריפט נפרד (לא מתוך הגיליון) עובד אותו דבר: https://script.google.com → New project → אותו `Code.gs` (הוא פותח את הגיליון עם `SpreadsheetApp.openById`) → אותם שלבי Deploy.

## אחרי שינוי בקוד

**Deploy → Manage deployments → Edit (העיפרון) → Version: New version → Deploy.**

הכתובת לא משתנה, ואין צורך לעדכן את `NOTES_ENDPOINT`. בלי גרסה חדשה האתר ממשיך לקרוא לגרסה הישנה.

## מה העמוד שולח

`POST` עם `Content-Type: text/plain;charset=utf-8` (בלי preflight) וגוף:

```json
{"id":"442","note":"טקסט ההערה"}
```

הסקריפט מוצא את השורה שבה **מזהה** שווה ל-`id` (גם אם בגיליון זה מספר) וכותב רק לתא **הערה**. הערה ריקה מוחקת את תוכן התא. עמודות אחרות, כולל נוסחאות של אחוז ההשלמה, לא נכתבות.

## עמודות רשות

לא חובה להוסיף עמודות. אם הן כבר קיימות, הסקריפט ממלא אותן בלי לשנות את השאר:

| עמודה | מתי נכתבת |
| --- | --- |
| עודכן | בכל שמירה מוצלחת (חותמת זמן) |
| עודכן על ידי | רק אם ב-JSON נשלח גם `"editor":"שם"` |

העמוד עצמו לא שולח שם עורך.

## גישה

**Anyone** נדרש כדי שהעמוד ישמור בלי חלון התחברות של גוגל. מי שמכיר את כתובת ה-web app יכול לעדכן הערות. אין לפרסם את הכתובת מחוץ לצוות.
