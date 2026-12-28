// Session 3 exercises: strings, lists, tuples and dictionaries.
// See s1.js for what each field means. No reference solution is stored here.

const START = "### start your code here ###\n\n\n### end your code here ###\n";

const H = `
def _has(ns, name):
    if name not in ns:
        return f"I can't find a variable named {name}. Names must match exactly, including capital letters."
    return None

def _close(v, exp, tol=1e-6):
    return isinstance(v, (int, float)) and not isinstance(v, bool) and abs(v - exp) <= tol * max(1, abs(exp))
`;

// Hidden helpers for the later exercises (the statements say what is ready).
const WMA = `
def weightedMovingAvg(historical_sales, t, k):
    if len(historical_sales[:t]) < k:
        return 'Error: not enough data'
    recent = historical_sales[t - k:t]
    return round(sum((i + 1) * recent[i] for i in range(k)) / (k * (k + 1) / 2))
`;
const DESKS = `forecast_dem = {"desk_A": {"eu": 1, "forecast": [119, 89, 111, 106, 153, 193, 173, 91, 143, 121, 170, 92]},
                "desk_B": {"eu": 1.5, "forecast": [59, 80, 57, 116, 118, 78, 51, 69, 76, 90, 109, 54]},
                "desk_C": {"eu": 3, "forecast": [47, 63, 47, 61, 66, 56, 41, 67, 73, 74, 73, 78]}}`;
const AGG = DESKS + `
agg_forecast = [forecast_dem["desk_A"]["eu"] * forecast_dem["desk_A"]["forecast"][t]
                + forecast_dem["desk_B"]["eu"] * forecast_dem["desk_B"]["forecast"][t]
                + forecast_dem["desk_C"]["eu"] * forecast_dem["desk_C"]["forecast"][t] for t in range(12)]
`;
const PLAN = AGG + `
def productionProjection(agg_forecast, production_plan):
    output = {'demand': agg_forecast, 'production': production_plan, 'inventory': [], 'employees': []}
    for t in range(12):
        previous = output['inventory'][t - 1] if t > 0 else 0
        output['inventory'].append(round(previous + production_plan[t] - agg_forecast[t], 1))
        output['employees'].append(round(production_plan[t] / 50, 1))
    return output
average_demand = round(sum(agg_forecast) / 12, 1)
level_plan = productionProjection(agg_forecast, [average_demand] * 12)
chase_plan = productionProjection(agg_forecast, agg_forecast)
`;

const INVOICE = `
prices = {'desk': 200, 'chair': 90}
ship_rates = {'AB': 10, 'BC': 15, 'NS': 25, 'ON': 8, 'QC': 8, 'SK': 16}

def order_total(product, qty, province):
    total = prices[product] * qty
    total = total + ship_rates.get(province, 0)
    if total >= 1000:
        total = total * 0.9
    return total
`;
const DESK_STORY = `<p class="story">A company makes three types of desks. A corner workstation (desk C) needs more work than a simple desk (desk A), so production is planned in <b>equivalent units</b> (EU): one desk A is 1 EU, one desk B is 1.5 EU and one desk C is 3 EU. The dictionary <code>forecast_dem</code> holds, for each desk, its EU and its forecast demand (in desks) for the next 12 periods.</p>`;

export const EXERCISES = [
  // ------------------------------------------------------------------ Before
  {
    id: "s3-before-strings",
    session: "Session 3",
    part: "Before class",
    title: "1. Strings: split and change case",
    learn: `
<p>A <b>string</b> is text. Each character has a position, an <b>index</b>, starting at <b>0</b>:</p>
<pre>province = "Alberta-AB"
print(len(province))      # 10 characters
print(province[0])        # 'A', the first character
print(province[-1])       # 'B', the last character
print(province[-2:])      # 'AB', the last 2 characters (a slice)
print(province.upper())   # 'ALBERTA-AB'
print(province.lower())   # 'alberta-ab'
print("A" in province)    # True
print(province.split('-'))  # ['Alberta', 'AB'], a list of pieces</pre>
<p><code>.capitalize()</code> makes the first letter upper case and the rest lower case. <code>+</code> joins two strings: <code>'Mont' + 'real'</code> is <code>'Montreal'</code>.</p>`,
    statement: `
<p>A shipping file writes locations as <code>city-PROVINCE</code>, but the city is in lower case. For <code>location = "montreal-qc"</code>:</p>
<ul>
<li><code>city</code>: the city with a capital first letter, <b>Montreal</b>;</li>
<li><code>province</code>: the province code in upper case, <b>QC</b>;</li>
<li><code>n_chars</code>: the number of characters in <code>location</code>.</li>
</ul>`,
    starter: "location = \"montreal-qc\"\nparts = location.split('-')     # ['montreal', 'qc']\n\ncity = ___\nprovince = ___\nn_chars = ___\n\nprint(city, province, n_chars)\n",
    check: H + `
def check(ns, code):
    for n in ["city", "province", "n_chars"]:
        e = _has(ns, n)
        if e:
            return False, e
    if ns["city"] == "montreal":
        return False, "city is 'montreal'. Use .capitalize() to make the first letter upper case."
    if ns["city"] != "Montreal":
        return False, f"city is {ns['city']!r}. It should be 'Montreal': the first piece of parts, capitalized."
    if ns["province"] == "qc":
        return False, "province is 'qc'. Use .upper() to get 'QC'."
    if ns["province"] != "QC":
        return False, f"province is {ns['province']!r}. It should be the second piece of parts, in upper case."
    if ns["n_chars"] != 11:
        return False, f"n_chars is {ns['n_chars']!r}. Use len(location)."
    return True, "Correct! city = 'Montreal', province = 'QC', and the location has 11 characters."
`,
  },
  {
    id: "s3-before-reference",
    session: "Session 3",
    part: "Before class",
    title: "2. Strings: read a product reference",
    learn: `
<p>Product references often pack information into one code. This reference has three parts, separated by <code>-</code>:</p>
<pre>ON41 - 12012012 - 56
│ └ supplier 41   │ └ product 56
└ province ON     └ produced on day 12, month 01, year 2012</pre>
<p>Split on <code>-</code>, then use <b>slices</b> to take part of a piece: <code>s[:2]</code> is the first 2 characters, <code>s[2:4]</code> the 3rd and 4th, and <code>s[4:]</code> everything from the 5th on.</p>
<p>A slice of a string is still a string. <code>int('2012')</code> turns it into the number 2012.</p>`,
    statement: `
<p>For the reference <code>'ON41-12012012-56'</code>, store:</p>
<ul>
<li><code>prov_code</code>: the province code, <b>'ON'</b> (text);</li>
<li><code>year</code>: the production year, <b>2012</b> (a number);</li>
<li><code>prod_ref</code>: the product number, <b>56</b> (a number).</li>
</ul>`,
    starter: "reference = 'ON41-12012012-56'\npieces = reference.split('-')     # ['ON41', '12012012', '56']\n\nprov_code = ___\nyear = ___\nprod_ref = ___\n\nprint('Province:', prov_code, '| year:', year, '| product:', prod_ref)\n",
    check: H + `
def check(ns, code):
    for n in ["prov_code", "year", "prod_ref"]:
        e = _has(ns, n)
        if e:
            return False, e
    if ns["prov_code"] != "ON":
        return False, f"prov_code is {ns['prov_code']!r}. Take the first 2 characters of the first piece."
    if ns["year"] == "2012":
        return False, "year is the text '2012'. Turn it into a number with int(...)."
    if ns["year"] != 2012:
        return False, f"year is {ns['year']!r}. The year is the last 4 characters of the second piece."
    if ns["prod_ref"] == "56":
        return False, "prod_ref is the text '56'. Turn it into a number with int(...)."
    if ns["prod_ref"] != 56:
        return False, f"prod_ref is {ns['prod_ref']!r}. It is the last piece."
    return True, "Correct! Province ON, produced in 2012, product 56."
`,
  },
  {
    id: "s3-before-lists",
    session: "Session 3",
    part: "Before class",
    title: "3. Lists: index, slice and append",
    learn: `
<p>A <b>list</b> holds several values in order, in square brackets. Like a string, its index starts at 0:</p>
<pre>prices = [12.5, 12.4, 12.0, 13.0]
print(len(prices))    # 4 values
print(prices[0])      # 12.5, the first
print(prices[-1])     # 13.0, the last
print(prices[1:3])    # [12.4, 12.0]: from index 1 up to, not including, 3
prices.append(12.7)   # adds 12.7 at the end
prices.remove(12.4)   # removes the value 12.4</pre>
<p><code>sum(prices)</code>, <code>max(prices)</code> and <code>min(prices)</code> also work on lists.</p>`,
    statement: `
<p>The list <code>prices</code> holds a product's price over the last 8 weeks. Store:</p>
<ul>
<li><code>first_price</code>: the first price;</li>
<li><code>last_three</code>: a list with the last 3 prices;</li>
<li><code>highest</code>: the highest price.</li>
</ul>
<p>Then add this week's price, <b>12.9</b>, at the end of <code>prices</code>.</p>`,
    starter: "prices = [12.5, 12.4, 12.0, 13.0, 12.6, 13.5, 12.8, 11.7]\n\nfirst_price = ___\nlast_three = ___\nhighest = ___\n\n# add this week's price, 12.9, at the end of the list\n___\n\nprint(first_price, last_three, highest)\nprint(prices)\n",
    check: H + `
def check(ns, code):
    for n in ["first_price", "last_three", "highest", "prices"]:
        e = _has(ns, n)
        if e:
            return False, e
    if ns["first_price"] != 12.5:
        return False, f"first_price is {ns['first_price']!r}. The first element has index 0."
    lt = ns["last_three"]
    if lt == [12.8, 11.7, 12.9] or lt == [13.5, 12.8, 11.7, 12.9]:
        return False, "last_three includes 12.9: take the slice before you append the new price."
    if lt != [13.5, 12.8, 11.7]:
        return False, f"last_three is {lt!r}. A slice with a negative start, like [-3:], gives the last 3."
    if ns["highest"] != 13.5:
        return False, f"highest is {ns['highest']!r}. max(prices) gives the highest value."
    if ns["prices"] != [12.5, 12.4, 12.0, 13.0, 12.6, 13.5, 12.8, 11.7, 12.9]:
        return False, f"prices is {ns['prices']!r}. Add 12.9 at the end with prices.append(12.9)."
    return True, "Correct! You read, sliced and changed a list."
`,
  },
  {
    id: "s3-before-comprehension",
    session: "Session 3",
    part: "Before class",
    title: "4. Lists: build a new list in one line",
    learn: `
<p>A <b>list comprehension</b> builds a new list from another one, in one line. These two pieces of code give the same list:</p>
<pre>product_price = [1.5, 2.4, 2.0, 3.0]
product_demand = [100, 200, 150, 400]
n = len(product_price)

# with a for loop
revenue = []
for i in range(n):
    revenue.append(product_price[i] * product_demand[i])

# with a list comprehension
revenue = [product_price[i] * product_demand[i] for i in range(n)]
print(revenue)    # [150.0, 480.0, 300.0, 1200.0]</pre>
<p>Add an <code>if</code> at the end to keep only some elements:</p>
<pre>expensive = [p for p in product_price if p > 2]    # [2.4, 3.0]</pre>`,
    statement: `
<p>The list <code>orders</code> holds this week's order sizes. Shipping costs <b>$2.50</b> per unit. Use list comprehensions to make:</p>
<ul>
<li><code>ship_cost</code>: the shipping cost of each order (order size × 2.5);</li>
<li><code>big_orders</code>: only the orders of <b>more than 100</b> units.</li>
</ul>`,
    starter: "orders = [120, 80, 150, 95, 200]\nrate = 2.5     # shipping cost per unit ($)\n\nship_cost = ___\nbig_orders = ___\n\nprint('Shipping cost of each order:', ship_cost)\nprint('Orders above 100 units:', big_orders)\n",
    check: H + `
def check(ns, code):
    for n in ["ship_cost", "big_orders"]:
        e = _has(ns, n)
        if e:
            return False, e
    sc, bo = ns["ship_cost"], ns["big_orders"]
    if not isinstance(sc, list):
        return False, f"ship_cost should be a list, but it is {type(sc).__name__}. Put the expression inside [ ... for ... ]."
    if sc != [300.0, 200.0, 375.0, 237.5, 500.0]:
        return False, f"ship_cost is {sc!r}. Multiply each order by rate."
    if bo == [120, 150, 200] and ">=" in code:
        return True, "Correct! (>= 100 gives the same result here, since no order is exactly 100.)"
    if bo != [120, 150, 200]:
        return False, f"big_orders is {bo!r}. Keep the order only if it is more than 100: add if ... > 100 at the end."
    return True, "Correct! Shipping costs [300, 200, 375, 237.5, 500], and 3 orders are above 100 units."
`,
  },
  {
    id: "s3-before-tuples",
    session: "Session 3",
    part: "Before class",
    title: "5. Tuples: values that can't change",
    learn: `
<p>A <b>tuple</b> is like a list, but in round brackets, and it can't be changed after it's made:</p>
<pre>province_tuple = ('Quebec', 'Ontario', 'Alberta')
print(province_tuple[0])           # 'Quebec': reading works
province_tuple.append('Manitoba')  # AttributeError: a tuple has no append</pre>
<p>Use a tuple for values that must not change by mistake. To change them, make a list copy with <code>list(...)</code> and change the copy:</p>
<pre>province_list = list(province_tuple)
province_list.append('Manitoba')</pre>`,
    statement: `
<p>The company's warehouses are kept in a tuple. A new warehouse opens in <b>Vancouver</b>. Make a list copy named <code>warehouse_list</code>, add <code>'Vancouver'</code> to it, and leave the tuple <code>warehouses</code> as it is.</p>`,
    starter: "warehouses = ('Montreal', 'Toronto', 'Calgary')\n\nwarehouse_list = ___\n___\n\nprint('Tuple:', warehouses)\nprint('List:', warehouse_list)\n",
    check: H + `
def check(ns, code):
    e = _has(ns, "warehouse_list")
    if e:
        return False, e
    wl = ns["warehouse_list"]
    if isinstance(wl, tuple):
        return False, "warehouse_list is still a tuple. Make a list with list(warehouses)."
    if ns.get("warehouses") != ("Montreal", "Toronto", "Calgary"):
        return False, "The tuple warehouses changed. Leave it as it is and change only the list."
    if wl == ["Montreal", "Toronto", "Calgary"]:
        return False, "warehouse_list doesn't have Vancouver yet. Add it with .append(...)."
    if wl != ["Montreal", "Toronto", "Calgary", "Vancouver"]:
        return False, f"warehouse_list is {wl!r}. It should be the three warehouses, then 'Vancouver'."
    return True, "Correct! The tuple stays the same, and the list copy has 4 warehouses."
`,
  },
  {
    id: "s3-before-dict",
    session: "Session 3",
    part: "Before class",
    title: "6. Dictionaries: look up a shipping rate",
    learn: `
<p>A <b>dictionary</b> stores pairs of a <b>key</b> and a <b>value</b>, in curly brackets. You look a value up by its key, not by a position:</p>
<pre>ship_rates = {'AB': 10, 'ON': 8, 'QC': 8}
print(ship_rates['ON'])     # 8
ship_rates['MB'] = 12.5     # adds a new pair (or changes an existing one)
print(ship_rates.keys())    # the keys: 'AB', 'ON', 'QC', 'MB'</pre>
<p>Looking up a key that isn't there with <code>[ ]</code> stops the program with a <b>KeyError</b>. <code>.get(key, default)</code> gives the default instead:</p>
<pre>print(ship_rates.get('PE', 'not available'))   # 'not available'</pre>`,
    statement: `
<p>An online retailer charges shipping by province. Shipping isn't available to Prince Edward Island (PE). Store:</p>
<ul>
<li><code>rate_qc</code>: the rate for Quebec (QC);</li>
<li><code>rate_pe</code>: the rate for PE, which should be the text <b>'not available'</b>, without an error.</li>
</ul>
<p>The retailer has just started shipping to New Brunswick. Add <b>NB</b> to <code>ship_rates</code> with a rate of <b>20</b>.</p>`,
    starter: "ship_rates = {'AB': 10, 'BC': 15, 'MB': 12.5, 'NL': 30.5, 'NS': 25,\n              'ON': 8, 'QC': 8, 'SK': 16, 'YT': 18.5}\n\nrate_qc = ___\nrate_pe = ___\n\n# add NB with a rate of 20\n___\n\nprint('QC:', rate_qc, '| PE:', rate_pe, '| NB:', ship_rates.get('NB'))\n",
    check: H + `
def check(ns, code):
    for n in ["rate_qc", "rate_pe", "ship_rates"]:
        e = _has(ns, n)
        if e:
            return False, e
    if ns["rate_qc"] != 8:
        return False, f"rate_qc is {ns['rate_qc']!r}. Look up the key 'QC'."
    if ns["rate_pe"] is None:
        return False, "rate_pe is None. Give .get a second argument: the text to use when the key is missing."
    if ns["rate_pe"] != "not available":
        return False, f"rate_pe is {ns['rate_pe']!r}. It should be the text 'not available'."
    if ns["ship_rates"].get("NB") != 20:
        return False, "ship_rates has no NB with a rate of 20 yet. Add it with ship_rates['NB'] = 20."
    return True, "Correct! QC costs 8, PE isn't available, and NB now costs 20."
`,
  },
  // ------------------------------------------------------------------ During
  {
    id: "s3-d-orderref",
    session: "Session 3",
    part: "During class",
    title: "Ex 1. Reference codes for new orders",
    statement: `
<p>A small business wants an informative code for each new order. Complete the function <code>OrderRef</code> so that it returns the code from:</p>
<ul>
<li>the client ID (3 letters), for example <code>'MTL'</code>;</li>
<li>the date the order was placed, as <code>DD/MM/YYYY</code>, for example <code>'13/01/2021'</code>;</li>
<li>the time it was placed, as <code>HH:MM</code>, for example <code>'18:20'</code>.</li>
</ul>
<p>The code has the format <b>CLIENT.YYYY-MM-DD.HHMM</b>. For the example above: <code>'MTL.2021-01-13.1820'</code>.</p>
<p class="tip">Hint: <code>.split('/')</code> and <code>.split(':')</code> give the pieces of the date and the time. Join strings with <code>+</code>.</p>`,
    starter: "def OrderRef(client_id, plac_date, plac_time):\n    # client_id: 3 letters, plac_date: 'DD/MM/YYYY', plac_time: 'HH:MM'\n    # returns the code 'CLIENT.YYYY-MM-DD.HHMM'\n\n    ### start your code here ###\n\n\n    ### end your code here ###\n\n    return code\n\nprint(OrderRef('MTL', '13/01/2021', '18:20'))    # should be MTL.2021-01-13.1820\n",
    check: `
def check(ns, code):
    f = ns.get("OrderRef")
    if not callable(f):
        return False, "I can't find the function OrderRef. Keep its def line."
    cases = [(("MTL", "13/01/2021", "18:20"), "MTL.2021-01-13.1820"), (("QCX", "05/11/2022", "09:05"), "QCX.2022-11-05.0905")]
    for args, exp in cases:
        try:
            r = f(*args)
        except Exception as e:
            if "'code'" in str(e):
                return False, "The function has no code to return. Build code between the start and end lines."
            return False, f"OrderRef{args} stopped with {type(e).__name__}: {e}"
        if r == exp:
            continue
        if isinstance(r, str) and r.replace(".", "").replace("-", "") == exp.replace(".", "").replace("-", ""):
            return False, f"OrderRef{args} returned {r!r}. The pieces are right; check the separators: a dot after the client, dashes in the date, a dot before the time."
        if r == "MTL.2021-01-13.1820":
            return False, "It works for the example, but OrderRef('QCX', '05/11/2022', '09:05') gives the same code. Use the inputs, not fixed text."
        return False, f"OrderRef{args} returned {r!r}, but {exp!r} was expected. The date goes from DD/MM/YYYY to YYYY-MM-DD."
    return True, "Correct! OrderRef('MTL', '13/01/2021', '18:20') = 'MTL.2021-01-13.1820'."
`,
  },
  {
    id: "s3-d-wma-steps",
    session: "Session 3",
    part: "During class",
    title: "Ex 2.1 Weighted moving average, step by step",
    statement: `
<p>A <b>weighted moving average</b> (WMA) forecasts next period's demand from the last <b>k</b> periods, giving more weight to recent ones. The most recent period gets weight k, the one before k − 1, and so on down to 1. Then divide by the sum of the weights, k(k + 1)/2:</p>
<p class="f">F<sub>t+1</sub> = ( k·D<sub>t</sub> + (k−1)·D<sub>t−1</sub> + … + 1·D<sub>t−k+1</sub> ) / ( k(k+1)/2 )</p>
<p><b>Worked example with k = 2.</b> Sales were 125, 142, 120 and 153 units from January to April. The last 2 months are March (120) and April (153). April is the most recent, so it gets weight 2, and March gets weight 1. The sum of the weights is 2 + 1 = 3:</p>
<p class="f">F<sub>May</sub> = (2 × 153 + 1 × 120) / 3 = 426 / 3 = 142</p>
<p><b>Your turn, with k = 3.</b> Compute the forecast for May with the last 3 months and store it, rounded to a whole number, in <code>forecast_may</code>. The steps are in the code:</p>
<ol>
<li><code>recent</code>: the last 3 sales, oldest first: [142, 120, 153];</li>
<li><code>weights</code>: [1, 2, 3], so the oldest gets 1 and the most recent gets 3;</li>
<li>multiply each sale by its weight and add them up;</li>
<li>divide by the sum of the weights and round.</li>
</ol>`,
    starter: "sales = [125, 142, 120, 153]     # January to April\nk = 3\n\n# 1. the last k sales (a slice), oldest first\nrecent = ___\n\n# 2. the weights 1, 2, ..., k\nweights = list(range(1, k + 1))\n\n# 3. weighted sum: recent[0]*weights[0] + recent[1]*weights[1] + ...\nweighted_sum = ___\n\n# 4. divide by the sum of the weights and round\nforecast_may = ___\n\nprint('recent:', recent, '| weights:', weights, '| weighted sum:', weighted_sum)\nprint('Forecast for May:', forecast_may)\n",
    check: H + `
def check(ns, code):
    for n in ["recent", "weighted_sum", "forecast_may"]:
        e = _has(ns, n)
        if e:
            return False, e
    r = ns["recent"]
    if r == [125, 142, 120]:
        return False, "recent is [125, 142, 120]: those are the first 3 months. A negative start, sales[-k:], gives the last k."
    if r != [142, 120, 153]:
        return False, f"recent is {r!r}. It should be the last 3 sales: [142, 120, 153]."
    ws = ns["weighted_sum"]
    if _close(ws, 3 * 142 + 2 * 120 + 1 * 153):
        return False, f"weighted_sum is {ws}: the weights are reversed. The most recent sale (153) gets the largest weight, 3."
    if _close(ws, 142 + 120 + 153):
        return False, f"weighted_sum is {ws}: that's a plain sum. Multiply each sale by its weight first."
    if not _close(ws, 1 * 142 + 2 * 120 + 3 * 153):
        return False, f"weighted_sum is {ws}. It should be 1×142 + 2×120 + 3×153. A list comprehension with range(k) and sum(...) works well."
    f = ns["forecast_may"]
    if _close(f, 841 / 6) and not isinstance(f, int):
        return False, f"forecast_may is {f}. Round it to a whole number with round(...)."
    if f == 280 or _close(f, 841 / 3):
        return False, f"forecast_may is {f}. Divide by the sum of the weights, k(k + 1)/2 = 6."
    if f != 140:
        return False, f"forecast_may is {f!r}, but 140 was expected."
    return True, "Correct! (1×142 + 2×120 + 3×153) / 6 = 140.17, so the forecast for May is 140 units."
`,
  },
  {
    id: "s3-d-wma-function",
    session: "Session 3",
    part: "During class",
    title: "Ex 2.2 WMA as a function",
    statement: `
<p>Now put the steps of Exercise 2.1 into a function, <code>weightedMovingAvg(historical_sales, t, k)</code>, that forecasts period <code>t</code> from the k periods just before it. The list's index starts at 0, so the periods before t are <code>historical_sales[t-k:t]</code>.</p>
<ul>
<li><b>Error check:</b> if there are fewer than k sales before period t, return the text <code>'Error: not enough data'</code>. <code>len(historical_sales[:t])</code> gives the number of sales before t.</li>
<li><b>Forecast:</b> otherwise, return the WMA rounded to a whole number.</li>
</ul>
<p>With the 12 months of <code>sales</code> in the code, the forecasts for month 13 (t = 12) should be <b>128</b> with k = 2, <b>129</b> with k = 3 and <b>130</b> with k = 5. With k = 15 there isn't enough data.</p>
<p class="tip">Hint: use <code>if</code> / <code>else</code> for the error check. In the <code>else</code> part, reuse your lines from Exercise 2.1, with <code>sales[-k:]</code> replaced by <code>historical_sales[t-k:t]</code>.</p>`,
    starter: "def weightedMovingAvg(historical_sales, t, k):\n    # historical_sales: list of past sales, t: period to forecast (index), k: periods to use\n\n    ### start your code here ###\n\n\n    ### end your code here ###\n\nsales = [125, 142, 120, 153, 156, 135, 128, 117, 140, 134, 132, 126]   # index 0 to 11\n\nprint('k = 2:', weightedMovingAvg(sales, 12, 2))\nprint('k = 3:', weightedMovingAvg(sales, 12, 3))\nprint('k = 5:', weightedMovingAvg(sales, 12, 5))\nprint('k = 15:', weightedMovingAvg(sales, 12, 15))\n",
    check: `
def check(ns, code):
    f = ns.get("weightedMovingAvg")
    if not callable(f):
        return False, "I can't find the function weightedMovingAvg. Keep its def line."
    def ref(h, t, k):
        if len(h[:t]) < k:
            return 'Error: not enough data'
        r = h[t - k:t]
        return round(sum((i + 1) * r[i] for i in range(k)) / (k * (k + 1) / 2))
    s = [125, 142, 120, 153, 156, 135, 128, 117, 140, 134, 132, 126]
    for t, k in [(12, 2), (12, 3), (12, 5), (4, 3), (8, 4), (12, 15), (2, 3)]:
        try:
            r = f(s, t, k)
        except Exception as e:
            if isinstance(ref(s, t, k), str):
                return False, f"weightedMovingAvg(sales, {t}, {k}) stopped with {type(e).__name__}. There are only {t} sales before period {t}, fewer than k = {k}: check len(historical_sales[:t]) first and return 'Error: not enough data'."
            return False, f"weightedMovingAvg(sales, {t}, {k}) stopped with {type(e).__name__}: {e}"
        exp = ref(s, t, k)
        if r == exp:
            continue
        if r is None:
            return False, f"weightedMovingAvg(sales, {t}, {k}) gave None. Check that each branch returns a value."
        if isinstance(exp, str):
            return False, f"weightedMovingAvg(sales, {t}, {k}) returned {r!r}, but there are only {t} sales before period {t}: it should return 'Error: not enough data'."
        rev = round(sum((k - i) * s[t - k + i] for i in range(k)) / (k * (k + 1) / 2))
        if r == rev:
            return False, f"weightedMovingAvg(sales, {t}, {k}) returned {r}: the weights are reversed. The most recent sale gets weight k."
        if isinstance(r, float):
            return False, f"weightedMovingAvg(sales, {t}, {k}) returned {r}. Round the forecast to a whole number."
        return False, f"weightedMovingAvg(sales, {t}, {k}) returned {r!r}, but {exp} was expected. Does it use historical_sales[t-k:t]?"
    return True, "Correct! 128, 129 and 130 for k = 2, 3 and 5, and an error message when k is too large."
`,
  },
  {
    id: "s3-d-wma-dict",
    session: "Session 3",
    part: "During class",
    title: "Ex 3. Forecasts in a dictionary",
    statement: `
<p>The dictionary <code>sales_2020</code> holds the vehicle sales in Canada in each month of 2020. Imagine it's the end of October, and you want to test how well the WMA would have forecast <b>November</b> and <b>December</b>.</p>
<p>Use your <code>weightedMovingAvg</code> function with k = 3 and k = 4, and store the four forecasts in the nested dictionary <code>forecast_wma</code>:</p>
<pre>forecast_wma = {'k=3': {'November': ..., 'December': ...},
                'k=4': {'November': ..., 'December': ...}}</pre>
<p class="tip">Hints: <code>list(sales_2020.values())</code> gives the sales as a list (January has index 0). November is index 10, so it is forecast with t = 10. Change a value in a nested dictionary with <code>forecast_wma['k=3']['November'] = ...</code>.</p>
<p class="tip">Ready for you: <code>weightedMovingAvg</code> from Exercise 2.2 is already defined.</p>`,
    starter: "sales_2020 = {'January': 83512, 'February': 101788, 'March': 148052, 'April': 152187,\n              'May': 157082, 'June': 156891, 'July': 150800, 'August': 138210,\n              'September': 137349, 'October': 125731, 'November': 118521, 'December': 114376}\n\nforecast_wma = {'k=3': {'November': None, 'December': None},\n                'k=4': {'November': None, 'December': None}}\n\n" + START + "print('Forecasts:', forecast_wma)\nprint('Actual:   November', sales_2020['November'], '| December', sales_2020['December'])\n",
    setup: WMA,
    check: `
def check(ns, code):
    fw = ns.get("forecast_wma")
    if not isinstance(fw, dict):
        return False, "I can't find the dictionary forecast_wma."
    exp = {'k=3': {'November': 131684, 'December': 124062}, 'k=4': {'November': 134219, 'December': 126418}}
    for k in exp:
        if not isinstance(fw.get(k), dict):
            return False, f"forecast_wma['{k}'] should be a dictionary with November and December."
        for m in exp[k]:
            v = fw[k].get(m)
            if v is None:
                return False, f"forecast_wma['{k}']['{m}'] is still empty."
            if v == exp[k][m]:
                continue
            if m == "November" and v == exp[k]["December"]:
                return False, f"forecast_wma['{k}']['November'] is the December forecast. November is index 10, so use t = 10."
            return False, f"forecast_wma['{k}']['{m}'] is {v!r}, but {exp[k][m]} was expected. Check t (10 for November, 11 for December) and k."
    return True, "Correct! With k = 3: 131,684 and 124,062. With k = 4: 134,219 and 126,418. Both overestimate the falling sales."
`,
  },
  {
    id: "s3-d-invoice", setupGiven: true,  // its setup is given code (not an earlier answer), so the notebook download includes it
    session: "Session 3",
    part: "During class",
    title: "Ex 4. Would you send this invoice?",
    setup: INVOICE,
    learn: `
<p><b>Code that runs is not always right.</b> An AI assistant wrote <code>order_total(product, qty, province)</code>, which calculates the total of a customer order. It runs without any error. To find out whether it follows the business rules, you work out a few orders <b>by hand</b> and compare.</p>
<p>The rules given to the AI:</p>
<ol>
<li><b>Products:</b> price × quantity.</li>
<li><b>Discount:</b> 10% off the products if they cost $1,000 or more.</li>
<li><b>Shipping:</b> add the province's rate at full price (no 10% off).</li>
<li><b>Provinces:</b> we only ship to the provinces in <code>ship_rates</code>. For any other province, there is no order: the answer is <code>None</code>.</li>
</ol>
<p>Ready for you: <code>prices = {'desk': 200, 'chair': 90}</code>, <code>ship_rates = {'AB': 10, 'BC': 15, 'NS': 25, 'ON': 8, 'QC': 8, 'SK': 16}</code> and the AI's <code>order_total</code>.</p>`,
    statement: `
<p><code>cases</code> is a list of three orders. Each order is a tuple: product, quantity, province and the expected answer, worked out by hand with the four rules.</p>
<table>
<tr><th>Order</th><th>Why test it?</th><th>Expected (by hand)</th></tr>
<tr><td>1 desk to QC</td><td>a normal order</td><td>200 + 8 = 208 (done)</td></tr>
<tr><td>11 chairs to NS</td><td>products just below $1,000</td><td>?</td></tr>
<tr><td>1 desk to PE</td><td>a province we don't ship to</td><td>?</td></tr>
</table>
<p><b>Your task</b> (about 10 minutes):</p>
<ol>
<li>On paper, work out the expected answers of orders 2 and 3, and replace the two <code>___</code> in <code>cases</code>.</li>
<li>Press <b>Run</b>. The loop is written: it runs the AI's code on each order and prints True when it matches your answer.</li>
<li>For the NS order, set <code>loss_ns</code> to how much money the company loses: your expected answer minus the AI's result.</li>
</ol>`,
    starter: "# 1. your answers, worked out by hand (order 1 is done)\n# product, qty, province, expected\ncases = [('desk', 1, 'QC', 208),\n         ('chair', 11, 'NS', ___),\n         ('desk', 1, 'PE', ___)]\n\n# 2. the AI's code on the same orders (already written)\nfor product, qty, province, expected in cases:\n    result = order_total(product, qty, province)\n    print(province, result, result == expected)\n\n# 3. the money lost on the NS order: expected minus the AI's result\nloss_ns = ___\n",
    check: H + `
def check(ns, code):
    e = _has(ns, "cases")
    if e:
        return False, e
    c = ns["cases"]
    if not isinstance(c, list) or len(c) != 3 or not all(isinstance(x, tuple) and len(x) == 4 for x in c):
        return False, "cases should still be a list of 3 tuples: (product, qty, province, expected)."
    ns_exp, pe_exp = c[1][3], c[2][3]
    if ns_exp != 1015:
        if ns_exp == 913.5 or ns_exp == 916.5:
            return False, "Order 2 gives the AI's answer, not the rules' answer. 11 chairs cost 11 × 90 = 990: is that $1,000 or more? Then add the NS shipping rate."
        return False, "Order 2 isn't right yet. Start with the products only: 11 × 90. Is that $1,000 or more? Then add the shipping rate of NS at full price."
    if pe_exp is not None:
        return False, "Order 3 isn't right yet. Is PE in ship_rates? If not, rule 4 says there is no order: type None, without quotes."
    e = _has(ns, "loss_ns")
    if e:
        return False, e
    if not _close(ns["loss_ns"], 101.5):
        return False, "Look at the NS line in the output: the AI's result is 913.5. loss_ns is your expected answer minus that result."
    return True, "Correct! The normal order is right, but the other two are wrong. NS: the AI adds the shipping before checking the $1,000, so 990 + 25 = 1,015 gets 10% off, and the company loses $101.50 on one order. PE: ship_rates.get(province, 0) gives 0 for a province that isn't there, so the AI accepts the PE order for $200, with free shipping, although you don't ship there. If you had tested only the first order, you would have trusted this code. The fix: check the province first, apply the discount to the products only, then add the shipping."
`,
  },
  // ------------------------------------------------------------------ After
  {
    id: "s3-a-agg",
    session: "Session 3",
    part: "After class",
    title: "Ex 1.1 Aggregate forecast in equivalent units",
    statement: DESK_STORY + `
<p>Make a list <code>agg_forecast</code> with the total forecast in EU for each of the 12 periods:</p>
<p class="f">AF<sub>t</sub> = F<sub>t</sub><sup>A</sup> · EU<sup>A</sup> + F<sub>t</sub><sup>B</sup> · EU<sup>B</sup> + F<sub>t</sub><sup>C</sup> · EU<sup>C</sup></p>
<p class="tip">Hint: <code>forecast_dem["desk_B"]["eu"]</code> is 1.5 and <code>forecast_dem["desk_B"]["forecast"][0]</code> is desk B's forecast for the first period. A list comprehension over <code>range(12)</code> works well.</p>`,
    starter: DESKS + "\n\n" + START + "print('Aggregated forecast:', agg_forecast)\n",
    check: `
def check(ns, code):
    a = ns.get("agg_forecast")
    if a is None:
        return False, "I can't find a variable named agg_forecast."
    exp = [348.5, 398.0, 337.5, 463.0, 528.0, 478.0, 372.5, 395.5, 476.0, 478.0, 552.5, 407.0]
    if not isinstance(a, list):
        return False, f"agg_forecast should be a list, but it is {type(a).__name__}."
    if len(a) != 12:
        return False, f"agg_forecast has {len(a)} elements, but there are 12 periods."
    if a[0] == 119 + 59 + 47:
        return False, "agg_forecast adds the desks without their equivalent units. Multiply each forecast by its eu."
    for t, (x, e) in enumerate(zip(a, exp)):
        if abs(x - e) > 1e-9:
            return False, f"Period index {t}: agg_forecast is {x}, but {e} was expected."
    return True, "Correct! 348.5 EU in the first period, up to 552.5 EU in the eleventh."
`,
  },
  {
    id: "s3-a-peak",
    session: "Session 3",
    part: "After class",
    title: "Ex 1.2 The busiest period",
    statement: DESK_STORY + `
<p>From <code>agg_forecast</code>, find:</p>
<ul>
<li><code>peak_demand</code>: the highest aggregate forecast;</li>
<li><code>peak_period</code>: the period it happens in, counting periods from <b>1</b> to 12 (not from 0).</li>
</ul>
<p class="tip">Hint: <code>max(...)</code> gives the largest value, and <code>agg_forecast.index(value)</code> gives its index (from 0).</p>
<p class="tip">Ready for you: <code>agg_forecast</code> from Exercise 1.1 is already defined.</p>`,
    starter: START + "print('Peak demand:', peak_demand, 'EU in period', peak_period)\n",
    setup: AGG,
    check: H + `
def check(ns, code):
    for n in ["peak_demand", "peak_period"]:
        e = _has(ns, n)
        if e:
            return False, e
    if not _close(ns["peak_demand"], 552.5):
        return False, f"peak_demand is {ns['peak_demand']!r}. max(agg_forecast) gives the highest value."
    if ns["peak_period"] == 10:
        return False, "peak_period is 10: that's the index, which starts at 0. Periods are counted from 1, so add 1."
    if ns["peak_period"] != 11:
        return False, f"peak_period is {ns['peak_period']!r}. Find the index of peak_demand, then add 1."
    return True, "Correct! The busiest period is period 11, with 552.5 EU."
`,
  },
  {
    id: "s3-a-desk-totals",
    session: "Session 3",
    part: "After class",
    title: "Ex 1.3 Total demand of each desk",
    statement: DESK_STORY + `
<p>Make a dictionary <code>total_units</code> with the total forecast over the 12 periods for each desk, in desks (not in EU), with the same keys as <code>forecast_dem</code>:</p>
<pre>{'desk_A': ..., 'desk_B': ..., 'desk_C': ...}</pre>
<p class="tip">Hint: <code>for desk in forecast_dem:</code> goes through the keys. Start with an empty dictionary, <code>total_units = {}</code>, and fill it in the loop.</p>`,
    starter: DESKS + "\n\n" + START + "print('Total desks over 12 periods:', total_units)\n",
    check: `
def check(ns, code):
    t = ns.get("total_units")
    if not isinstance(t, dict):
        return False, "I can't find the dictionary total_units."
    exp = {'desk_A': 1561, 'desk_B': 957, 'desk_C': 746}
    for d, e in exp.items():
        if d not in t:
            return False, f"total_units has no key {d!r}. Use the same keys as forecast_dem."
        if abs(t[d] - e * {'desk_A': 1, 'desk_B': 1.5, 'desk_C': 3}[d]) < 1e-9 and d != 'desk_A':
            return False, f"total_units[{d!r}] is {t[d]}: that's in EU. The exercise asks for the number of desks."
        if abs(t[d] - e) > 1e-9:
            return False, f"total_units[{d!r}] is {t[d]!r}, but {e} was expected. sum(...) adds up a list."
    return True, "Correct! 1,561 desks A, 957 desks B and 746 desks C over the 12 periods."
`,
  },
  {
    id: "s3-a-projection",
    session: "Session 3",
    part: "After class",
    title: "Ex 2.1 Plan production, inventory and staff",
    statement: `
<p>Two classic strategies for an aggregate plan:</p>
<ul>
<li><b>Level production:</b> produce the same amount every period (the average demand) and use inventory as a buffer.</li>
<li><b>Chase demand:</b> produce exactly the demand of each period, so inventory stays at zero but the workforce changes.</li>
</ul>
<p>Complete the function <code>productionProjection(agg_forecast, production_plan)</code>. It returns a dictionary with four lists of 12 elements. <code>'demand'</code> and <code>'production'</code> are already filled. You fill:</p>
<ul>
<li><code>'inventory'</code>: the stock at the end of each period, Inv<sub>t</sub> = Inv<sub>t−1</sub> + Prod<sub>t</sub> − Dem<sub>t</sub>, starting from 0. A negative value means a backlog.</li>
<li><code>'employees'</code>: the employees needed each period. Each employee makes <b>50 EU</b> per period.</li>
</ul>
<p>Round every number to one decimal with <code>round(x, 1)</code>.</p>
<p class="tip">Hint: <code>output['inventory'][t-1]</code> is the previous period's inventory. In the first period (t = 0) there is no previous period, so use 0.</p>
<p class="tip">Ready for you: <code>agg_forecast</code> from Exercise 1.1 is already defined.</p>`,
    starter: "def productionProjection(agg_forecast, production_plan):\n    output = {'demand': agg_forecast,\n              'production': production_plan,\n              'inventory': [],\n              'employees': []}\n\n    ### start your code here ###\n\n\n    ### end your code here ###\n\n    return output\n\naverage_demand = round(sum(agg_forecast) / 12, 1)\nprint('Level production:', productionProjection(agg_forecast, [average_demand] * 12))\nprint('Chase demand:', productionProjection(agg_forecast, agg_forecast))\n",
    setup: AGG,
    check: `
def check(ns, code):
    f = ns.get("productionProjection")
    if not callable(f):
        return False, "I can't find the function productionProjection. Keep its def line."
    agg = [348.5, 398.0, 337.5, 463.0, 528.0, 478.0, 372.5, 395.5, 476.0, 478.0, 552.5, 407.0]
    def ref(a, p):
        inv, emp = [], []
        for t in range(12):
            inv.append(round((inv[t - 1] if t else 0) + p[t] - a[t], 1))
            emp.append(round(p[t] / 50, 1))
        return inv, emp
    for name, plan in [("level", [436.2] * 12), ("chase", agg), ("other", [400] * 12)]:
        try:
            out = f(list(agg), list(plan))
        except Exception as e:
            return False, f"productionProjection stopped with {type(e).__name__}: {e}"
        if not isinstance(out, dict):
            return False, "productionProjection should return the dictionary output."
        inv, emp = ref(agg, plan)
        gi, ge = out.get("inventory"), out.get("employees")
        if not isinstance(gi, list) or len(gi) != 12:
            return False, f"output['inventory'] should be a list of 12 values, but it has {len(gi) if isinstance(gi, list) else 'no'} values."
        if name == "level" and abs(gi[0] - inv[0]) < 0.11 and abs(gi[1] - (plan[1] - agg[1])) < 0.11:
            return False, "Each period's inventory starts again from 0. Add the previous period's inventory: Inv(t-1) + Prod(t) - Dem(t)."
        for t in range(12):
            if abs(gi[t] - inv[t]) > 0.051:
                return False, f"With the {name} plan, inventory in period index {t} is {gi[t]}, but {inv[t]} was expected."
        if not isinstance(ge, list) or len(ge) != 12:
            return False, "output['employees'] should be a list of 12 values."
        for t in range(12):
            if abs(ge[t] - emp[t]) > 0.051:
                return False, f"With the {name} plan, employees in period index {t} is {ge[t]}, but {emp[t]} was expected (production / 50)."
    return True, "Correct! Level production needs 8.7 employees every period; chase demand needs between 6.8 and 11.1."
`,
  },
  {
    id: "s3-a-compare",
    session: "Session 3",
    part: "After class",
    title: "Ex 2.2 Compare the two strategies",
    statement: `
<p>The two plans from Exercise 2.1 are ready: <code>level_plan</code> (level production) and <code>chase_plan</code> (chase demand). Each is the dictionary returned by <code>productionProjection</code>. Find:</p>
<ul>
<li><code>n_backlog</code>: in how many periods the level plan has a <b>negative</b> inventory (a backlog);</li>
<li><code>max_employees_chase</code>: the largest number of employees the chase plan needs in any period.</li>
</ul>
<p class="tip">Hint: <code>level_plan['inventory']</code> is a list. Count with a loop, or with <code>len([x for x in ... if x &lt; 0])</code>.</p>
<p class="tip">Ready for you: <code>agg_forecast</code>, <code>productionProjection</code>, <code>level_plan</code> and <code>chase_plan</code> are already defined.</p>`,
    starter: START + "print('Periods with a backlog in the level plan:', n_backlog)\nprint('Most employees needed in the chase plan:', max_employees_chase)\n",
    setup: PLAN,
    // for the notebook download: the plans the statement says are ready, built with the student's own function
    notebookSetup: `average_demand = round(sum(agg_forecast) / 12, 1)
level_plan = productionProjection(agg_forecast, [average_demand] * 12)
chase_plan = productionProjection(agg_forecast, agg_forecast)`,
    check: H + `
def check(ns, code):
    for n in ["n_backlog", "max_employees_chase"]:
        e = _has(ns, n)
        if e:
            return False, e
    nb = ns["n_backlog"]
    if nb == 10:
        return False, "n_backlog is 10: that counts the periods with positive inventory. Count the negative ones."
    if nb != 2:
        return False, f"n_backlog is {nb!r}. Count the values of level_plan['inventory'] that are below 0."
    m = ns["max_employees_chase"]
    if _close(m, 552.5):
        return False, "max_employees_chase is 552.5: that's the production. Use chase_plan['employees']."
    if not _close(m, 11.1):
        return False, f"max_employees_chase is {m!r}. max(chase_plan['employees']) gives the largest value."
    return True, "Correct! The level plan has a backlog in 2 periods, and chase demand needs up to 11.1 employees: 2.4 more than the level plan's 8.7."
`,
  },
];
