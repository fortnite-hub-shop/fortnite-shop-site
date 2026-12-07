# Fortnite Item Shop — אתר חי (GitHub Pages)

עמוד שמציג את כל שופ הפורטנייט, מתעדכן אוטומטית כל 3 שעות דרך GitHub Actions.
אין צורך בשרת, במחשב דלוק או בהתקנות.

## איך זה עובד

- `build.cjs` — מושך את השופ מ-`fortnite-api.com`, בונה את `docs/index.html` (עמוד סטטי מלא, כולל כל הפריטים).
- `.github/workflows/update.yml` — מריץ את `build.cjs` כל 3 שעות (וגם בלחיצה ידנית), ומעלה commit רק אם השופ באמת השתנה.
- `docs/` — מה ש-GitHub Pages מגיש. `site/template.html` הוא התבנית של העמוד.

## עדכון ידני

Actions → **Update shop** → **Run workflow**.

## הרצה מקומית

```
node build.cjs
```

אפשר גם מקובץ JSON שמור:

```
set SHOP_JSON=C:\path\to\shop.json && node build.cjs
```

## הערות

- אם ה-API לא זמין בזמן ריצה — הדף הקיים נשאר כמו שהוא (בלי commit ריק).
- העמוד עצמו לא קורא מהאינטרנט: הנתונים מוטבעים בו, כך שהוא נטען מהר ועובד גם אם ה-API חסום אצל הצופה.
- תמונות הפריטים נטענות מ-CDN של fortnite-api.
