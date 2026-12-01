#!/usr/bin/env python3
"""One-off helper that read the Stealth Health cookbook PDF into the app's PREP_BOOK (Nov 2026).
Step 1 (extract): pdftotext -f 23 -l 88 -bbox BOOK.pdf meals.html; python3 tools/cookbook.py extract meals.html meals.json
Step 2 (parse):   python3 tools/cookbook.py parse meals.json prep.json   -> recipes with shopping amounts (spices,
                  sauces and oils keep their spoon amounts in tbsp; packets, bay leaves and sprigs are counted)
The output was pasted into src/app.js as PREP_BOOK. Only names, pages, servings, calories, protein and ingredient
amounts are kept; recipe methods are not copied."""
import sys

def extract(argv):
    import re, json, sys, html
    sys.argv=['x']+argv
    s=open(sys.argv[1]).read()
    pages=re.findall(r'<page width="[\d.]+" height="[\d.]+">(.*?)</page>',s,re.S)
    out=[]
    for pi,pg in enumerate(pages):
        pno=23+pi
        W=[(float(a),float(b),float(c),float(d),html.unescape(w)) for a,b,c,d,w in re.findall(r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>',pg)]
        # title: words above "Per"
        per=[w for w in W if w[4]=='Per']
        yper=per[0][1] if per else 120
        title=' '.join(w[4] for w in sorted([w for w in W if w[1]<yper-2],key=lambda w:(round(w[1]),w[0])))
        mk=re.search(r'makes\s+(\d+)',' '.join(w[4] for w in W if abs(w[1]-yper)<4))
        macro=' '.join(w[4] for w in sorted([w for w in W if yper+5<w[1]<yper+60],key=lambda w:w[0]))
        yi=[w[1] for w in W if w[4].lower()=='ingredients']; yo=[w[1] for w in W if w[4].lower()=='instructions']
        if not yi or not yo: out.append({'page':pno,'title':title,'err':'no markers'}); continue
        region=[w for w in W if yi[0]+8<w[1]<yo[0]-2]
        xs=sorted(set(round(w[0]) for w in region))
        x0=min(w[0] for w in region)
        # right column start: most common rounded xMin among words with x > x0+100 that start lines
        lines={}; keys=[]
        for w in sorted(region,key=lambda w:w[3]):  # cluster by baseline (yMax); fraction glyphs sit a bit off
            k=next((k for k in keys if abs(k-w[3])<5.5),None)
            if k is None: k=w[3]; keys.append(k)
            lines.setdefault(k,[]).append(w)
        starts=[]
        for y,ws in lines.items():
            ws.sort(key=lambda w:w[0])
            prev=None
            for w in ws:
                if prev is None or w[0]-prev[2]>15: starts.append(round(w[0]))
                prev=w
        from collections import Counter
        c=Counter(x for x in starts if x>x0+100)
        split=c.most_common(1)[0][0]-3 if c else 10**9
        cols=[[],[]]
        for y in sorted(lines):
            for ci,(lo,hi) in enumerate([(0,split),(split,10**9)]):
                t=' '.join(w[4] for w in lines[y] if lo<=w[0]<hi)
                if t.strip(): cols[ci].append(t)
        out.append({'page':pno,'title':title,'makes':int(mk.group(1)) if mk else None,'macro':macro,'ing':cols[0]+['|']+cols[1]})
    json.dump(out,open(sys.argv[2],'w'),indent=1,ensure_ascii=False)
    for o in out: print(o['page'],o.get('makes'),o['title'][:50],'|',o.get('macro','')[:70], o.get('err',''))

def parse(argv):
    import json, re, sys, math
    sys.argv=['x']+argv
    m=json.load(open(sys.argv[1]))
    SKIP_PAGES={27,52,60,70,72,76} if len(sys.argv) < 4 else set()  # slow cooker book: burritos (Lance: ignore); other books pick pages before parsing
    FR={'½':.5,'⅓':1/3,'⅔':2/3,'¼':.25,'¾':.75,'⅛':.125}
    def num(t):
        t=t.replace('~','').strip(); tot=0; ok=False
        for part in re.findall(r'\d+/\d+|\d+(?:\.\d+)?|[½⅓⅔¼¾⅛]',t):
            if part in FR: tot+=FR[part]
            elif '/' in part: a,b=part.split('/'); tot+=int(a)/int(b)
            else: tot+=float(part)
            ok=True
        return tot if ok else None
    UNITS=r'(oz|lb|lbs|ml|cups?|tbsp|tsp|packets?|cans?|slices?|cloves?|stalks?|bunch(?:es)?|bundles?|heads?|pieces?|large|medium|small|whole|sprigs?)'
    # ---- canonical grocery items: (regex on lowercased raw name, name, aisle, unit, grams per that unit (None = count), cup grams for cup->unit)
    C=[
     # pantry staples (just check you have)
     (r'\bsalt\b|black pepper|^pepper$|cayenne|paprika|cumin|oregano|chili powder|garlic powder|onion powder|seasoning|chili flakes|red pepper flakes|crushed red pepper|thyme|rosemary|cinnamon|bay lea|bouillon|curry powder|garam masala|turmeric|coriander|nutmeg|cornstarch|corn starch|baking soda|\bsugar\b|sweetener|\bwater\b|\boil\b|vinegar|soy sauce|honey|maple syrup|mirin|worcestershire|fish sauce|oyster sauce|sriracha|hot sauce|ketchup|mustard|mayo|tomato paste|miso|gochujang|chili crisp|harissa|curry paste|garlic paste|ginger paste|garlic pur|ginger pur|nutritional yeast|sesame seeds|pesto|relish|ponzu|marmalade|adobo sauce|chili garlic sauce|pasta water|spice blend|chile de arbol|guajillo|cheddar powder|jalape[ñn]o brine|\\bflour\\b|ranch\\b|chimichurri|truffle|everything bagel|cajun|old bay|lemon pepper|hot honey|furikake|sesame|ponzu','*','Pantry','',None),
     # dinner-book extras (breads, wraps, deli, seafood)
     (r'\bbuns?\b|slider rolls|hawaiian rolls','Buns (brioche or burger)','Bread & grains','each',None),
     (r'english muffin','English muffins','Bread & grains','each',None),
     (r'tortilla','Tortillas','Bread & grains','each',None),
     (r'flatbread|naan|pita|lavash','Flatbreads','Bread & grains','each',None),
     (r'pizza (crust|dough)|crust','Pizza crust','Bread & grains','each',None),
     (r'sourdough|bread slice|slices? of bread|\bbread\b|sub roll|baguette|ciabatta','Bread (sandwich, sub or sourdough)','Bread & grains','each',None,{'slice':1}),
     (r'corn ?flakes','Corn flakes','Canned & dry','oz',28.35,{'cup':28}),
     (r'panko|bread ?crumbs','Panko breadcrumbs','Canned & dry','oz',28.35,{'cup':60}),
     (r'pickle juice|pickles?\b','Pickles (jar)','Canned & dry','each',None,{'cup':0,'tbsp':0,'oz':0,'slice':0}),
     (r'\bham\b','Deli ham','Meat & seafood','oz',28.35),
     (r'turkey(?! bacon| pepperoni)|ground turkey','Ground turkey','Meat & seafood','oz',28.35),
     (r'sausage','Chicken sausage','Meat & seafood','oz',28.35),
     (r'\bwings\b','Chicken wings','Meat & seafood','oz',28.35),
     (r'tenderloin|tenders','Chicken breast','Meat & seafood','oz',28.35),
     (r'tuna','Sushi-grade tuna','Meat & seafood','oz',28.35),
     (r'shrimp','Shrimp','Meat & seafood','oz',28.35),
     (r'swiss','Swiss cheese','Dairy & eggs','slice',None,{'oz':1}),
     (r'pepper ?jack|monterey','Pepper jack','Dairy & eggs','oz',28.35,{'cup':113}),
     (r'heavy cream|half and half','Heavy cream','Dairy & eggs','cup',240),
     (r'grits','Grits','Bread & grains','cup',160),
     (r'marinara|pizza sauce','Marinara or pizza sauce','Canned & dry','cup',245),
     (r'lettuce|romaine|mixed greens|arugula','Lettuce or greens','Produce','each',None,{'cup':0.2,'oz':0.15}),
     (r'edamame','Frozen edamame','Frozen','cup',150),
     (r'mango','Mangoes','Produce','each',None),
     (r'nori|seaweed','Nori sheets','Canned & dry','each',None),
     (r'cauliflower','Cauliflower','Produce','each',None),
     (r'zucchini','Zucchini','Produce','each',None),
     # meat
     (r'chicken breast','Chicken breast','Meat & seafood','oz',28.35),
     (r'ground chicken','Ground chicken','Meat & seafood','oz',28.35),
     (r'chicken thigh','Chicken thighs (boneless, skinless)','Meat & seafood','oz',28.35),
     (r'ground beef','Lean ground beef (93–96%)','Meat & seafood','oz',28.35),
     (r'brisket|chuck','Flat-cut brisket or chuck roast','Meat & seafood','oz',28.35),
     (r'flank|steak','Flank or lean steak','Meat & seafood','oz',28.35),
     (r'pork loin','Pork loin','Meat & seafood','oz',28.35),
     (r'chorizo','Pork chorizo','Meat & seafood','oz',28.35),
     (r'turkey bacon','Turkey bacon','Meat & seafood','slice',None),
     (r'bacon bits','Bacon bits (pre-cooked)','Meat & seafood','oz',28.35),
     (r'bacon','Center-cut bacon','Meat & seafood','slice',None),
     (r'prosciutto','Prosciutto','Meat & seafood','oz',28.35),
     (r'pepperoni','Turkey pepperoni','Meat & seafood','oz',28.35,{'cup':120}),
     # dairy
     (r'cottage','2% cottage cheese','Dairy & eggs','oz',28.35,{'cup':226}),
     (r'greek yogurt|skyr','Plain 0% Greek yogurt or skyr','Dairy & eggs','oz',28.35,{'cup':245}),
     (r'evaporated milk','Fat-free evaporated milk','Dairy & eggs','cup',240),
     (r'whole milk','Whole milk','Dairy & eggs','cup',240),
     (r'milk','Milk (1% or fat-free)','Dairy & eggs','cup',240),
     (r'cream cheese','⅓-fat cream cheese','Dairy & eggs','oz',28.35,{'cup':232}),
     (r'coconut cream','Coconut cream','Canned & dry','cup',240),
     (r'sour cream','Light sour cream','Dairy & eggs','oz',28.35,{'cup':240}),
     (r'cheddar','Sharp cheddar','Dairy & eggs','oz',28.35,{'cup':113}),
     (r'mozzarella','Reduced-fat mozzarella','Dairy & eggs','oz',28.35,{'cup':113}),
     (r'parmigiano|parmesan rind','Parmesan (Parmigiano Reggiano)','Dairy & eggs','oz',28.35,{'cup':100}),
     (r'parmesan','Parmesan (Parmigiano Reggiano)','Dairy & eggs','oz',28.35,{'cup':100}),
     (r'feta','Feta','Dairy & eggs','oz',28.35,{'cup':150}),
     (r'goat cheese','Goat cheese','Dairy & eggs','oz',28.35,{'cup':150}),
     (r'cotija','Cotija','Dairy & eggs','oz',28.35,{'cup':120}),
     (r'ricotta','Low-fat ricotta','Dairy & eggs','oz',28.35,{'cup':246}),
     (r'provolone','Provolone','Dairy & eggs','slice',None,{'oz':1}),
     (r'american cheese','American cheese','Dairy & eggs','slice',None),
     (r'gruy','Gruyère','Dairy & eggs','oz',28.35,{'cup':100}),
     (r'asiago','Asiago','Dairy & eggs','oz',28.35,{'cup':100}),
     (r'peanut butter','Peanut butter','Canned & dry','cup',258),
     (r'butter(?! ?beans)','Butter','Dairy & eggs','tbsp',14.2,{'cup':16}),
     (r'egg whites','Egg whites (carton)','Dairy & eggs','cup',243),
     (r'\beggs?\b','Eggs','Dairy & eggs','each',50),
     (r'tzatziki','Tzatziki (store-bought)','Dairy & eggs','oz',28.35,{'cup':240}),
     # grains
     (r'lasagna','Oven-ready lasagna noodles','Bread & grains','oz',28.35),
     (r'orzo','Orzo','Bread & grains','oz',28.35),
     (r'momofuku|sweet & spicy noodles','Momofuku Sweet & Spicy noodles','Bread & grains','packet',None),
     (r'noodles','Noodles','Bread & grains','oz',28.35),
     (r'bow tie|farfalle','Bow tie pasta','Bread & grains','oz',28.35),
     (r'penne','Penne','Bread & grains','oz',28.35),
     (r'rigatoni','Rigatoni','Bread & grains','oz',28.35),
     (r'shell','Shell pasta','Bread & grains','oz',28.35),
     (r'linguine','Linguine','Bread & grains','oz',28.35),
     (r'macaroni','Macaroni','Bread & grains','oz',28.35),
     (r'pasta','Pasta (any shape)','Bread & grains','oz',28.35,{'cup':100}),
     (r'short[ -]grain|sushi','Short-grain (sushi) rice','Bread & grains','cup',200),
     (r'jasmine','Jasmine rice','Bread & grains','cup',185),
     (r'basmati','Basmati rice','Bread & grains','cup',185),
     (r'cooked rice','Rice (cook ahead; day-old)','Bread & grains','cup',200),
     (r'\brice\b','Rice','Bread & grains','cup',185),
     (r'hoagie|roll','Hoagie rolls','Bread & grains','each',None),
     (r'fries','Frozen fries','Frozen','oz',28.35,{'cup':85}),
     # produce
     (r'sweet onion','Sweet onions','Produce','each',None),
     (r'green onion|scallion','Green onions','Produce','bunch',None,{'stalk':1/6,'each':1/6,'bundle':1}),
     (r'red onion','Red onions','Produce','each',None),
     (r'onion','Onions','Produce','each',None),
     (r'shallot','Shallots','Produce','each',None),
     (r'garlic','Garlic','Produce','clove',None,{'cup':48,'tbsp':3,'tsp':1,'each':1}),
     (r'ginger','Fresh ginger','Produce','each',None,{'cup':0,'tbsp':0,'tsp':0}),
     (r'cilantro','Cilantro','Produce','bunch',None),
     (r'chive','Chives','Produce','bunch',None),
     (r'\bdill','Dill','Produce','bunch',None),
     (r'parsley','Parsley','Produce','bunch',None),
     (r'thai basil','Thai basil','Produce','bunch',None),
     (r'basil|italian herbs','Basil','Produce','bunch',None),
     (r'lime','Limes','Produce','each',None),
     (r'lemon','Lemons','Produce','each',None),
     (r'bell pepper','Bell peppers','Produce','each',None),
     (r'poblano','Poblano peppers','Produce','each',None),
     (r'chipotle','Chipotle peppers in adobo (7 oz can)','Canned & dry','can',None),
     (r'pickled jalape','Pickled jalapeños (jar)','Canned & dry','each',None,{'cup':0,'tbsp':0,'oz':0}),
     (r'jalape|fresno|red chil','Jalapeños','Produce','each',None),
     (r'tomatillo','Tomatillos','Produce','each',None),
     (r'cucumber','Cucumbers','Produce','each',None),
     (r'carrot','Carrots','Produce','each',None),
     (r'spinach','Spinach','Produce','oz',28.35,{'cup':30}),
     (r'broccoli','Broccoli florets','Produce','oz',28.35,{'cup':90}),
     (r'pineapple','Pineapple','Produce','each',None),
     (r'sweet potato','Sweet potatoes','Produce','each',200),
     (r'potato','Yukon gold potatoes','Produce','oz',28.35),
     (r'avocado','Avocados','Produce','each',150),
     (r'apple','Applesauce (unsweetened)','Canned & dry','cup',245),
     (r'pico','Pico de gallo','Produce','oz',28.35,{'cup':240}),
     (r'pickled red onion','Pickled red onions','Canned & dry','',None),
     (r'mushroom','Frozen mixed mushrooms','Frozen','oz',28.35,{'cup':70}),
     (r'frozen veg|mixed frozen','Frozen mixed vegetables','Frozen','oz',28.35,{'cup':130}),
     (r'frozen corn','Frozen corn','Frozen','oz',28.35,{'cup':145}),
     (r'canned corn|\bcorn\b','Canned corn','Canned & dry','oz',28.35),
     # canned & dry
     (r'san marzano','San Marzano tomatoes (28 oz can)','Canned & dry','can',794),
     (r'crushed.*fire|fire.*crushed|blended fire','Crushed fire-roasted tomatoes (14 oz can)','Canned & dry','can',400),
     (r'fire.?roasted','Diced fire-roasted tomatoes (14 oz can)','Canned & dry','can',400),
     (r'peeled or crushed|crushed tomatoes','Crushed tomatoes (28 oz can)','Canned & dry','can',794),
     (r'tomato sauce','Tomato sauce','Canned & dry','cup',245),
     (r'sun-?dried','Sundried tomatoes','Canned & dry','oz',28.35,{'cup':130}),
     (r'tomato','Tomatoes','Produce','each',150),
     (r'red enchilada','Red enchilada sauce','Canned & dry','cup',240),
     (r'green enchilada','Green enchilada sauce','Canned & dry','cup',240),
     (r'green chile','Diced green chiles (4 oz cans)','Canned & dry','oz',28.35,{'cup':227}),
     (r'black beans','Black beans (15 oz can)','Canned & dry','can',425),
     (r'beef bone broth|beef broth','Beef bone broth','Canned & dry','cup',240),
     (r'broth','Chicken bone broth','Canned & dry','cup',240),
     (r'bbq sauce','Sugar-free BBQ sauce','Canned & dry','cup',240),
     (r'buffalo','Buffalo wing sauce','Canned & dry','cup',240),
     (r'korean bbq','Korean BBQ marinade','Canned & dry','cup',240),
     (r'salsa','Salsa','Canned & dry','cup',240),
     (r'orange juice','Orange juice','Dairy & eggs','cup',240),
     (r'dr pepper','Dr Pepper (can)','Canned & dry','can',355,{'cup':0.68}),
     (r'beer|modelo','Modelo Negro beer','Canned & dry','each',None,{'oz':1/12}),
     (r'giardiniera','Chicago-style giardiniera (jar)','Canned & dry','each',None,{'oz':1/16}),
     (r'pepperoncini','Pepperoncini (jar)','Canned & dry','each',None,{'oz':1/16}),
     (r'curry cube|golden curry|curry roux','Golden Curry roux','Canned & dry','box',None,{'each':1/12}),
     (r'amy|vegetable soup','Amy’s Southwestern Vegetable soup (can)','Canned & dry','can',None),
     (r'sesame','*','Pantry','',None),
    ]
    def canon(raw):
        l=raw.lower()
        for row in C:
            if re.search(row[0],l): return row
        return None
    unknown=set()
    def toUnit(row,grams,q,u):
        _,name,ais,unit,gper=row[:5]; conv=row[5] if len(row)>5 else {}
        if unit=='': return 0
        if grams is not None and gper and u not in (unit,) and not (unit=='each' and u=='each'):
            return grams/gper
        if u==unit: return q
        if u in conv: return q*conv[u]
        if u=='oz' and unit=='cup' and gper: return q*28.35/gper
        if u=='cup' and unit=='oz' and 'cup' in conv: return q*conv['cup']/28.35
        if u in ('tbsp','tsp') and 'cup' in conv: return q/(16 if u=='tbsp' else 48)*conv['cup']/(gper if unit!='oz' else 28.35)*(1 if unit!='oz' else 1)
        if u in ('tbsp','tsp') and unit=='cup': return q/(16 if u=='tbsp' else 48)
        if grams is not None and gper: return grams/gper
        if unit=='box' and u=='each': return q/12
        if unit=='each' and u in ('each','packet','can'): return q
        if unit in ('bunch','clove','slice','can','packet') and u in ('each','bunch','packet','can','slice','clove'): return q
        if q is None: return 1
        if unit in ('bunch','can','each') and u in ('tbsp','tsp','cup'):
            if name=='Lemons': return q*5.33 if u=='cup' else q/3 if u=='tbsp' else q/9
            if name=='Limes': return q*8 if u=='cup' else q/2 if u=='tbsp' else q/6
            return 1
        if name.startswith('Milk') or name.startswith('Parmesan'): return 0
        unknown.add((name,u,unit)); return q
    out=[]
    for o in m:
        if o['page'] in SKIP_PAGES: continue
        raw=[]; per=False; skip=False
        for ln in o['ing']:
            if ln=='|': skip=False; continue
            if (ln.rstrip().endswith(':') and not re.match(r'^\d+\s*g',ln)) or re.match(r'^toppings',ln,re.I):
                raw.append(None); skip=False; per=bool(re.search(r'per (bowl|serving|sandwich|portion)|^sandwich',ln,re.I)); continue
            if re.match(r'^OR\b',ln): skip=True; continue   # an alternative to the line above: leave it out
            if skip or re.match(r'^(\(adjust|bread, 250)',ln): continue
            if per: ln='@'+ln  # per-serving amount: multiplied by servings below
            if raw and raw[-1] is not None and not ln.startswith('@') and (ln[:1].islower() or ln[:1]=='(' or re.match(r'^(Reggiano|Marzano|Sweet & Spicy|Chicken bone)',ln) or raw[-1].rstrip().endswith(('-',',',' or','with'))):
                raw[-1]=(raw[-1][:-1] if raw[-1].endswith('-') else raw[-1]+' ')+ln; continue
            raw.append(ln)
        items={}
        def pantry(raw,tb=0,cu=None):
            n=re.sub(r'\(.*?\)|\*','',raw); n=re.sub(r'^(of |a |an )','',n.strip(),flags=re.I)
            n=re.sub(r'\b(to taste|for garnish|optional|or to taste|as needed|post-cook mix)\b','',n,flags=re.I).strip(' ,.&-')
            if not n or re.search(r'^(water|cold water|pasta water|ice|bone broth or water)$',n,re.I): return
            if not tb and re.search(r'^(salt|pepper|black pepper|salt and pepper|salt & pepper|coarse salt|fine grain salt|ground black pepper)$|^(salt|pepper)[,/ &]',n,re.I): return
            for part in ([n] if not re.search(r',| & | and |/',n) else re.split(r',| & | and |/',n)):
                part=part.strip(' .'); 
                if not part or re.search(r'^water$',part,re.I) or (not tb and re.search(r'^(salt|pepper|black pepper)$',part,re.I)): continue
                if re.search(r'^(coarse |fine grain |kosher |sea )?salt$',part,re.I): part='Salt'
                if re.search(r'^(ground )?(black )?pepper$',part,re.I): part='Black pepper'
                part=re.sub(r'^(each:|dash|ground|dried|powdered|fresh|toasted|premium|seasoned)\s+','',part.strip(),flags=re.I)
                part=re.sub(r'^(each:|dash|ground|dried|powdered|fresh)\s+','',part,flags=re.I).strip()
                low=part.lower()
                PM=[(r'corn ?starch','Cornstarch'),(r'ketchup','Sugar-free ketchup'),(r'mayo','Light mayo'),(r'cayenne','Cayenne'),(r'miso','White miso paste'),(r'rice (wine )?vinegar','Rice vinegar'),
                    (r'sesame seed|^white$','Sesame seeds'),(r'chili flakes|red pepper flakes|crushed red pepper','Red pepper flakes'),(r'garlic (paste|pur)','Garlic purée (tube)'),(r'ginger (paste|pur)','Ginger purée (tube)'),
                    (r'oyster sauce','Oyster sauce'),(r'soy sauce','Soy sauce'),(r'bay lea','Bay leaves'),(r'thyme','Thyme'),(r'oregano','Oregano'),(r'^paprika$','Paprika'),(r'harissa','Harissa paste'),
                    (r'sesame oil','Sesame oil'),(r'^oil( of choice)?$|avocado oil','Avocado or olive oil'),(r'hot sauce','Hot sauce'),(r'cinnamon','Cinnamon'),(r'rosemary','Rosemary'),(r'sweetener|^sugar$','Sugar or sweetener'),
                    (r'bbq sauce','Sugar-free BBQ sauce'),(r'kinder','Kinder’s brown butter garlic seasoning'),(r'^(1% milk salt|sugar-free|spice blend|pasta water.*|chives)$','')]
                for pat,nm in PM:
                    if re.search(pat,low): part=nm; break
                if not part: continue
                part=part[:1].upper()+part[1:].lower() if not re.search(r'[A-Z]{2}|’',part[1:]) else part[:1].upper()+part[1:]; k=part
                if k not in items: items[k]=[k,0,'tbsp','Pantry']
                if cu: items[k][2]=cu
                items[k][1]+=tb
        def add(row,amt,raw=''):
            k=row[1] if row[1]!='*' else None
            if not k: pantry(raw); return
            if k not in items: items[k]=[k,0,row[3],row[2]]
            items[k][1]+=amt
        for L in [r for r in raw if r]:
            L=L.strip(); mult=1
            if L.startswith('@') or re.search(r'per portion',L,re.I): mult=o['makes']; L=L.lstrip('@')
            mu3=re.search(r'\{([\d½⅓¼¾ ]+) cups?\} uncooked',L)
            if mu3: add(canon('rice'),num(mu3.group(1))); continue
            if re.match(r'^(to taste|splash|dash|pinch|drizzle|each:|season|garnish with|optional:|handful)',L,re.I):
                for part in re.split(r',|&| and |:',re.sub(r'^(to taste:?|splash of|dash of|pinch of|drizzle:|each:|season to taste with:|garnish with:|optional:|handful (and garnish )?of( each:)?|handful)\s*','',L,flags=re.I)):
                    row=canon(part.strip())
                    if row: add(row,1 if row[3] in ('bunch','each') else 0,part.strip())
                continue
            mj=re.match(r'^juice (?:\+ zest |and zest )?of ([\d½¼-]+)\s*(limes?|lemons?)',L,re.I)
            if mj: add(canon(mj.group(2)),math.ceil(num(mj.group(1).split('-')[-1]) or 1)); continue
            grams=None; q=None; u=None; name=L
            mg=re.match(r'^~?([\d.]+)\s*g?\s*[\(\{]([^)\}]*)[\)\}]\s*(.*)$',L) or re.match(r'^~?([\d.]+)\s*g\s+(\(?)(.*)$',L)
            if mg:
                grams=float(mg.group(1)); us=mg.group(2); name=mg.group(3)
                mu=re.search(r'([\d½⅓⅔¼¾⅛ ./~]+)\s*'+UNITS+r'?',us,re.I) if us else None
                if mu and num(mu.group(1)) is not None: q=num(mu.group(1)); u=(mu.group(2) or 'each').lower()
                if us and re.search(r'\bcan\b',us,re.I): u='can'; q=1
            else:
                mq=re.match(r'^~?((?:\d+(?:\.\d+)?|[½⅓⅔¼¾⅛])(?:\s*[½⅓⅔¼¾⅛])?)(?:\s*[–-]\s*(\d+))?\s*(.*)$',L)
                if mq and not mq.group(3).startswith('%'):
                    q=num(mq.group(1)); q=float(mq.group(2)) if mq.group(2) else q
                    mu=re.match(UNITS+r'\b\.?\s*(?:of\s+)?(.*)$',mq.group(3),re.I)
                    if mu: u=mu.group(1).lower(); name=mu.group(2)
                    else: u='each'; name=mq.group(3)
                else: q=None; u=None
            u={'lbs':'lb','cups':'cup','packets':'packet','cans':'can','slices':'slice','cloves':'clove','stalks':'stalk','bunches':'bunch','bundles':'bundle','heads':'each','pieces':'each','large':'each','medium':'each','small':'each','whole':'each','sprigs':'each','sprig':'each'}.get(u,u)
            if u=='lb': q*=16; u='oz'
            if u=='ml': q/=240; u='cup'  # '240ml (1 cup) 1% milk' (p. 77)
            if re.search(r'\bcan of\b|\bcans? (crushed|fire|of)\b',name,re.I) and u in ('oz','each',None): u='can'; q=q if u=='each' and q else 1
            row=canon(name)
            if not row: unknown.add(('??',L,'')); continue
            if row[1]=='*':
                tb={'tsp':(q or 0)/3,'tbsp':q or 0,'cup':(q or 0)*16}.get(u,0) if q else 0
                if not tb and grams and u is None: tb=grams/15
                cu=None
                if q and u in ('packet','each'): tb=q; cu='packet' if u=='packet' else 'sprig' if re.search(r'sprig',L,re.I) else 'each'
                pantry(name,tb*mult,cu); continue
            if q is None and grams is None: add(row,1 if row[3] in ('bunch','each','can') else 0); continue
            amt=toUnit(row,grams,q,u)*mult
            if row[1].startswith('Chipotle'): amt=1 if not (u=='can' and q and q>1) else q   # a few peppers = one can
            if row[3]=='bunch' and u=='each' and (q or 0)>3: amt=1   # '15 basil leaves' = one bunch
            add(row,amt)
        lst=[]
        for k,(n,a,unit,ais) in items.items():
            a=round(a,3)
            if unit in ('each','clove','slice','can','packet','bunch','box'): a=max(a,1) if a>0 else 1
            if a<=0: a=0; unit=''  # amount not given ('as needed'): just check you have it
            lst.append([n,a,unit,ais])
        title=re.sub(r'\s+',' ',o['title']).strip()
        title=' '.join(w if (w.isupper() and len(w)<=3 and w not in ('AND',)) or w in ('BBQ',) else (w[:1].upper()+w[1:].lower() if w.isupper() or w.islower() else w) for w in title.split())
        title=re.sub(r"\bN’?\b","N",title).replace("Mac n’","Mac n’").replace(' & ',' & ')
        mc=re.search(r'(\d+)\s*Calories\s*(\d+)\s*g\s*Protein',o['macro'],re.I)
        out.append({'id':'sh%d'%o['page'],'name':title,'page':o['page'],'serves':o['makes'],'cal':int(mc.group(1)) if mc else None,'protein':int(mc.group(2)) if mc else None,'ing':lst})
    json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False,indent=0)
    print(len(out),'recipes'); print('UNKNOWN',sorted(unknown))

if __name__ == '__main__':
    {'extract': extract, 'parse': parse}[sys.argv[1]](sys.argv[2:])
