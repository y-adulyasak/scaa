// Session 4 exercises: pandas DataFrames (data structures II) and data preprocessing.
// See s1.js for what each field means. Extra fields used here:
//   packages: Python packages the page loads before running (pandas, matplotlib for charts, scipy for density plots)
//   data:     data files in the y-adulyasak/scanalytics repository, copied next to the student's code so pd.read_csv('name.csv') works
// No reference solution is stored here.

const START = "### start your code here ###\n\n\n### end your code here ###\n";
const PD = ["pandas"];
const PLOT = ["pandas", "matplotlib"];

const H = `
import pandas as pd

def _has(ns, name):
    if name not in ns:
        return f"I can't find a variable named {name}. Names must match exactly, including capital letters."
    return None

def _num(v):
    try:
        return float(v)
    except Exception:
        return None

def _close(v, exp, tol=0.006):
    x = _num(v)
    return x is not None and abs(x - exp) <= tol * max(1, abs(exp))

def _figs():
    import sys
    plt = sys.modules.get("matplotlib.pyplot")
    return len(plt.get_fignums()) if plt else 0
`;

const CEREAL = "import pandas as pd\ndf = pd.read_csv('salesCerealsOriginal.csv', parse_dates=['WEEK_END_DATE'])\n";
const INV = "import pandas as pd\ndf_inv = pd.read_csv('InvPolicy.csv', index_col='Week')\n";
const BASS_FUN = `import math
def Bass_cumulative_probability_Ft(p, q, t):
    return (1 - math.exp(-(p + q) * t)) / (1 + (q / p) * math.exp(-(p + q) * t))

def Bass_probability_ft(p, q, t):
    return (math.exp((p + q) * t) * p * (p + q) ** 2) / (p * math.exp((p + q) * t) + q) ** 2

m = 1650.041   # market size, in millions of phones (1.65 billion)
p = 0.002493   # coefficient of innovation
q = 0.132501   # coefficient of imitation
`;
const BASS_DF = "import pandas as pd\n" + BASS_FUN + `
bass_df = pd.DataFrame(index=list(range(40)))
bass_df.index.name = 'Quarter'
bass_df['ft'] = [Bass_probability_ft(p, q, t) for t in bass_df.index]
bass_df['Ft'] = [Bass_cumulative_probability_Ft(p, q, t) for t in bass_df.index]
bass_df['st'] = m * bass_df['ft']
bass_df['St'] = m * bass_df['Ft']
`;
const BASS_ACT = BASS_DF + `actual_sales = pd.read_csv('iphone_quarter_sales.csv', index_col='Quarter')
bass_df['Actual'] = actual_sales['Sales']
bass_df['CumulativeActual'] = bass_df['Actual'].cumsum()
bass_df['PError'] = (bass_df['Actual'] - bass_df['st']) / bass_df['Actual']
`;
// waiting times: each step's setup repeats the earlier steps
const WT = [
  "import pandas as pd\ndf_WT = pd.read_csv('day-case-waiting-times.csv', thousands=',')\n",
  "df_WT['quarter_ending'] = pd.to_datetime(df_WT['quarter_ending'], format='%d-%b-%y')\nfor col in df_WT.columns[-7:]:\n    df_WT[col] = pd.to_numeric(df_WT[col], errors='coerce', downcast='float')\n",
  "df_WT[df_WT.columns[-7:]] = df_WT[df_WT.columns[-7:]].fillna(0)\n",
  "df_WT['>26-52_weeks'] = df_WT[['>26-52_weeks', '>26-30_weeks']].max(axis=1)\ndf_WT = df_WT.drop(columns='>26-30_weeks')\n",
  "df_WT['total_patients'] = df_WT[df_WT.columns[-6:]].sum(axis=1)\n",
  "import math\ndf_WT['log_total_patients'] = [math.log(x + 1) for x in df_WT['total_patients']]\n",
];
const wt = (n) => WT.slice(0, n).join("");

const CEREAL_LEARN_NOTE = `<p class="tip">Ready for you: the cereal data is already loaded in <code>df</code>, and pandas is imported as <code>pd</code>.</p>`;
const WT_TABLE = `<p class="story">The file <code>day-case-waiting-times.csv</code> gives, for each quarter, the number of patients waiting for a day case admission in the Health and Social Care (HSC) Trusts of Northern Ireland, by trust, specialty, programme of care and waiting time band (<a href="https://data.world/datagov-uk/a593a0b3-29ef-48f2-b2b2-ceb83d841a3c" target="_blank" rel="noopener">original data</a>). The last 7 columns count patients by waiting time: <code>0-6_weeks</code>, <code>&gt;6-13_weeks</code>, <code>&gt;13-21_weeks</code>, <code>&gt;21-26_weeks</code>, <code>&gt;26-52_weeks</code>, <code>&gt;52_weeks</code> and <code>&gt;26-30_weeks</code>.</p>`;

const VAL_SIM = `import pandas as pd

def simulate(demand, init_inv, lead_time, s, S, fault=None):
    """Simulate a periodic (s, S) policy and return one row per week."""
    demand = list(demand)
    n = len(demand)
    receipt = [0] * (n + lead_time + 1)   # units arriving in each week
    rows = []
    inv = init_inv

    for t in range(n):
        start = inv
        end = start + receipt[t] - demand[t]
        if fault == 'no_backlog':         # mistake: negative inventory reset to 0
            end = max(0, end)

        in_transit = sum(receipt[t+1 : t+lead_time])
        if fault == 'no_in_transit':      # mistake: forgets orders on the way
            in_transit = 0
        position = end + in_transit

        order = 0
        if position < s:
            order = S - position
            if fault == 'fixed_order':    # mistake: orders S - s every time
                order = S - s
            arrival = t + lead_time
            if fault == 'early_arrival':  # mistake: lead time one week too short
                arrival = t + lead_time - 1
            receipt[arrival] += order

        rows.append([start, receipt[t], demand[t], end, order])
        inv = end

    columns = ['Start_Inv', 'Receipt', 'Demand', 'Ending_Inv', 'Order']
    df = pd.DataFrame(rows, columns=columns, index=range(1, n + 1))
    df.index.name = 'Week'
    return df

def simulate_ai(demand, init_inv, lead_time, s, S):
    return simulate(demand, init_inv, lead_time, s, S, fault='no_in_transit')

case = pd.DataFrame({
    'Demand': [15, 30, 15, 15, 15, 15],
    'Expected_Inv': [25, -5, -20, 20, 5, -10],
    'Expected_Order': [0, 55, 0, 0, 45, 0],
}, index=range(1, 7))
`;
const VAL_DEMAND = "demand = pd.read_csv('DemandScenarios.csv', index_col='Week')['Scenario1']\nr_ai = simulate_ai(demand, 27, 2, 25, 70)\n";

export const EXERCISES = [
  // ------------------------------------------------------------------ Before
  {
    id: "s4-before-dataframe",
    session: "Session 4",
    part: "Before class",
    title: "1. Your first DataFrame",
    packages: PD,
    learn: `
<p><b>pandas</b> is the Python library for tables of data. Import it once, under the short name <code>pd</code>:</p>
<pre>import pandas as pd</pre>
<p>A <b>DataFrame</b> is a table. One way to make one is from a dictionary: each key is a column name, and each value is the list of that column's values. All lists must have the same length.</p>
<pre>stock = pd.DataFrame({'warehouse': ['Montreal', 'Toronto'],
                      'units': [500, 320]})
print(stock)
#   warehouse  units
# 0  Montreal    500
# 1   Toronto    320</pre>
<p>Each row gets a number, its <b>index</b>, starting at 0. One column on its own is a <b>Series</b>: <code>stock['units']</code>. <code>len(stock)</code> gives the number of rows.</p>`,
    statement: `
<p>Make a DataFrame <code>sales</code> with this week's sales of three products:</p>
<table><tr><th>product</th><th>units</th><th>price</th></tr>
<tr><td>A</td><td>120</td><td>2.5</td></tr><tr><td>B</td><td>80</td><td>4.0</td></tr><tr><td>C</td><td>150</td><td>1.5</td></tr></table>
<p>Then store the number of rows in <code>n_rows</code>.</p>`,
    starter: "import pandas as pd\n\nsales = pd.DataFrame({'product': ['A', 'B', 'C'],\n                      'units': ___,\n                      'price': ___})\nn_rows = ___\n\nprint(sales)\nprint('Number of rows:', n_rows)\n",
    check: H + `
def check(ns, code):
    for n in ["sales", "n_rows"]:
        e = _has(ns, n)
        if e:
            return False, e
    s = ns["sales"]
    if not isinstance(s, pd.DataFrame):
        return False, "sales should be a DataFrame: pd.DataFrame({...})."
    if list(s.columns) != ["product", "units", "price"]:
        return False, f"The columns are {list(s.columns)}. They should be product, units and price."
    if list(s["units"]) != [120, 80, 150]:
        return False, f"The units column is {list(s['units'])}, but it should be [120, 80, 150]."
    if [float(x) for x in s["price"]] != [2.5, 4.0, 1.5]:
        return False, f"The price column is {list(s['price'])}, but it should be [2.5, 4.0, 1.5]."
    if ns["n_rows"] != 3:
        return False, f"n_rows is {ns['n_rows']!r}. len(sales) gives the number of rows."
    return True, "Correct! A DataFrame with 3 rows and 3 columns."
`,
  },
  {
    id: "s4-before-read",
    session: "Session 4",
    part: "Before class",
    title: "2. Read a data file",
    packages: PD,
    data: ["EN/S04_Data_Structures_2/salesCerealsOriginal.csv"],
    learn: `
<p>Most data comes from a file. <code>pd.read_csv('file.csv')</code> reads a CSV file (a table saved as text, which Excel can open too) into a DataFrame:</p>
<pre>df = pd.read_csv('salesCerealsOriginal.csv', parse_dates=['WEEK_END_DATE'])</pre>
<p><code>parse_dates</code> tells pandas that the column <code>WEEK_END_DATE</code> holds dates. Then:</p>
<ul>
<li><code>df.head()</code> gives the first 5 rows, a quick look at the data;</li>
<li><code>df.shape</code> gives the number of rows and columns, as a tuple: <code>(rows, columns)</code>;</li>
<li><code>df.dtypes</code> gives the type of each column.</li>
</ul>
<p>The file here holds 3 years of weekly cereal sales in one store: for each week and product (UPC code), the units sold, the price, and whether the product was in the store's flyer (<code>FEATURE</code>).</p>`,
    statement: `
<p>Read <code>salesCerealsOriginal.csv</code> into <code>df</code>, with <code>WEEK_END_DATE</code> as dates. Then store the number of rows in <code>n_rows</code> and the number of columns in <code>n_cols</code>, using <code>df.shape</code>.</p>`,
    starter: "import pandas as pd\n\ndf = ___\nn_rows, n_cols = ___\n\nprint(df.head())\nprint('Rows:', n_rows, '| columns:', n_cols)\n",
    check: H + `
def check(ns, code):
    for n in ["df", "n_rows", "n_cols"]:
        e = _has(ns, n)
        if e:
            return False, e
    df = ns["df"]
    if not isinstance(df, pd.DataFrame):
        return False, "df should be a DataFrame: use pd.read_csv(...)."
    if df.shape != (1067, 15):
        return False, f"df has shape {df.shape}. Read the whole file 'salesCerealsOriginal.csv'."
    if not pd.api.types.is_datetime64_any_dtype(df["WEEK_END_DATE"]):
        return False, "WEEK_END_DATE was read as text. Add parse_dates=['WEEK_END_DATE']."
    if (ns["n_rows"], ns["n_cols"]) == (15, 1067):
        return False, "n_rows and n_cols are swapped: df.shape gives (rows, columns)."
    if (ns["n_rows"], ns["n_cols"]) != (1067, 15):
        return False, f"n_rows is {ns['n_rows']!r} and n_cols is {ns['n_cols']!r}. Use n_rows, n_cols = df.shape."
    return True, "Correct! 1,067 rows (weeks × products) and 15 columns."
`,
  },
  {
    id: "s4-before-select",
    session: "Session 4",
    part: "Before class",
    title: "3. Pick columns and cells",
    packages: PD,
    data: ["EN/S04_Data_Structures_2/salesCerealsOriginal.csv"],
    setup: CEREAL,
    learn: `
<p>Ways to take part of a DataFrame:</p>
<pre>df['UNITS']              # one column (a Series)
df[['UPC', 'UNITS']]     # several columns: a list inside the brackets
df.at[0, 'UPC']          # one cell: row index 0, column 'UPC'
df.loc[0, 'UNITS']       # the same with .loc
df.loc[:5, ['UPC', 'UNITS']]   # rows 0 to 5, two columns
df.iloc[0, 2]            # by position: first row, third column</pre>
<p><code>.at</code> and <code>.loc</code> use the row and column <b>labels</b>; <code>.iloc</code> uses their <b>positions</b>, counted from 0.</p>` + CEREAL_LEARN_NOTE,
    statement: `
<p>Store:</p>
<ul>
<li><code>first_upc</code>: the UPC (product code) in the first row;</li>
<li><code>first_units</code>: the units sold in the first row;</li>
<li><code>small</code>: a DataFrame with only the columns <code>UPC</code> and <code>UNITS</code>, all rows.</li>
</ul>`,
    starter: "first_upc = ___\nfirst_units = ___\nsmall = ___\n\nprint('First UPC:', first_upc, '| units:', first_units)\nprint(small.head())\n",
    check: H + `
def check(ns, code):
    for n in ["first_upc", "first_units", "small"]:
        e = _has(ns, n)
        if e:
            return False, e
    if _num(ns["first_upc"]) != 1111085319:
        return False, f"first_upc is {ns['first_upc']!r}. Use df.at[0, 'UPC']."
    if _num(ns["first_units"]) != 14:
        return False, f"first_units is {ns['first_units']!r}. The first row's UNITS is df.at[0, 'UNITS']."
    s = ns["small"]
    if isinstance(s, pd.Series):
        return False, "small is a Series (one column). Put a list of two column names in the brackets: df[['UPC', 'UNITS']]."
    if not isinstance(s, pd.DataFrame) or list(s.columns) != ["UPC", "UNITS"]:
        return False, "small should be a DataFrame with the columns UPC and UNITS, in that order."
    if len(s) != 1067:
        return False, f"small has {len(s)} rows; it should keep all 1,067."
    return True, "Correct! The first row is product 1111085319 with 14 units."
`,
  },
  {
    id: "s4-before-filter",
    session: "Session 4",
    part: "Before class",
    title: "4. Keep only some rows",
    packages: PD,
    data: ["EN/S04_Data_Structures_2/salesCerealsOriginal.csv"],
    setup: CEREAL,
    learn: `
<p>A condition on a column gives True or False for each row. Put it inside <code>.loc[ ]</code> to keep only the rows where it's True:</p>
<pre>cheap = df.loc[df.PRICE &lt; 2]      # df.PRICE is the same as df['PRICE']
print(len(cheap))                 # how many rows are left</pre>
<p>Combine two conditions with <code>&amp;</code> (and) or <code>|</code> (or), each in its own brackets. The words <code>and</code> and <code>or</code> don't work here:</p>
<pre>cheap_in_flyer = df.loc[(df.PRICE &lt; 2) &amp; (df.FEATURE == 1)]</pre>` + CEREAL_LEARN_NOTE,
    statement: `
<p>For the product with UPC <b>1111085319</b>, store:</p>
<ul>
<li><code>one_product</code>: only the rows of that product;</li>
<li><code>n_weeks</code>: how many weeks (rows) it has;</li>
<li><code>n_featured</code>: in how many of those weeks it was in the flyer (<code>FEATURE == 1</code>).</li>
</ul>`,
    starter: "one_product = ___\nn_weeks = ___\n\nfeatured = ___\nn_featured = ___\n\nprint('Weeks:', n_weeks, '| weeks in the flyer:', n_featured)\n",
    check: H + `
def check(ns, code):
    for n in ["one_product", "n_weeks", "n_featured"]:
        e = _has(ns, n)
        if e:
            return False, e
    op = ns["one_product"]
    if not isinstance(op, pd.DataFrame):
        return False, "one_product should be a DataFrame: df.loc[df.UPC == 1111085319]."
    if set(op["UPC"].unique()) != {1111085319}:
        return False, "one_product has other products in it. Keep only the rows where df.UPC == 1111085319."
    if ns["n_weeks"] != 156:
        return False, f"n_weeks is {ns['n_weeks']!r}. len(one_product) gives the number of rows."
    if ns["n_featured"] == 4:
        return True, "Correct! 156 weeks of data, and the product was in the flyer in 4 of them."
    if ns["n_featured"] in (49, 50) or (isinstance(ns["n_featured"], int) and ns["n_featured"] > 4):
        return False, f"n_featured is {ns['n_featured']}: that counts every product. Combine both conditions with &, or filter one_product."
    return False, f"n_featured is {ns['n_featured']!r}. Keep the rows of one_product where FEATURE == 1, then count them."
`,
  },
  {
    id: "s4-before-summary",
    session: "Session 4",
    part: "Before class",
    title: "5. Summary numbers",
    packages: PD,
    data: ["EN/S04_Data_Structures_2/salesCerealsOriginal.csv"],
    setup: CEREAL,
    learn: `
<p>A column (Series) has summary methods:</p>
<pre>df.UNITS.sum()        # total
df.UNITS.mean()       # average
df.UNITS.max()        # largest value
df.UPC.unique()       # the different values in the column
df.UPC.nunique()      # how many different values
df.UPC.value_counts() # each value and how often it appears
df.describe()         # count, mean, min, max... of every numeric column</pre>` + CEREAL_LEARN_NOTE,
    statement: `
<p>Store:</p>
<ul>
<li><code>total_units</code>: the total units sold over the whole data;</li>
<li><code>n_products</code>: how many different products (UPC codes) there are;</li>
<li><code>avg_price</code>: the average price, rounded to 2 decimals.</li>
</ul>`,
    starter: "total_units = ___\nn_products = ___\navg_price = ___\n\nprint('Total units:', total_units, '| products:', n_products, '| average price: $', avg_price)\n",
    check: H + `
def check(ns, code):
    for n in ["total_units", "n_products", "avg_price"]:
        e = _has(ns, n)
        if e:
            return False, e
    if _num(ns["total_units"]) != 22679:
        return False, f"total_units is {ns['total_units']!r}. df.UNITS.sum() adds up the column."
    if _num(ns["n_products"]) == 1067:
        return False, "n_products is 1067: that counts rows. Count the different UPC values with nunique()."
    if _num(ns["n_products"]) != 7:
        return False, f"n_products is {ns['n_products']!r}. df.UPC.nunique() counts the different products."
    if not _close(ns["avg_price"], 2.91, 0.0001):
        if _close(ns["avg_price"], 2.9109, 0.001):
            return False, "avg_price is right, but round it to 2 decimals with round(..., 2)."
        return False, f"avg_price is {ns['avg_price']!r}. Use df.PRICE.mean() and round it to 2 decimals."
    return True, "Correct! 22,679 units of 7 products, at an average price of $2.91."
`,
  },
  {
    id: "s4-before-groupby",
    session: "Session 4",
    part: "Before class",
    title: "6. New column and group by",
    packages: PD,
    data: ["EN/S04_Data_Structures_2/salesCerealsOriginal.csv"],
    setup: CEREAL,
    learn: `
<p>A calculation on whole columns works row by row, and you can store it as a new column:</p>
<pre>df['DISCOUNT'] = df.BASE_PRICE - df.PRICE</pre>
<p><code>groupby</code> works like a PivotTable in Excel: it groups the rows by one column, then summarizes another column for each group.</p>
<pre>df.groupby('UPC').PRICE.mean()     # the average price of each product</pre>
<p>The result is a Series whose index is the product. <code>.idxmax()</code> gives the index of its largest value, and <code>.sort_values()</code> sorts it.</p>` + CEREAL_LEARN_NOTE,
    statement: `
<ol>
<li>Add a column <code>REVENUE</code> to <code>df</code>: units × price, for each row.</li>
<li>Store in <code>units_by_product</code> the total units of each product (group by <code>UPC</code>).</li>
<li>Store in <code>best_upc</code> the UPC of the best-selling product.</li>
</ol>`,
    starter: "df['REVENUE'] = ___\n\nunits_by_product = ___\nbest_upc = ___\n\nprint(units_by_product)\nprint('Best-selling product:', best_upc)\nprint('Total revenue: $', round(df.REVENUE.sum(), 2))\n",
    check: H + `
def check(ns, code):
    for n in ["df", "units_by_product", "best_upc"]:
        e = _has(ns, n)
        if e:
            return False, e
    df = ns["df"]
    if "REVENUE" not in df.columns:
        return False, "df has no REVENUE column yet. Add it with df['REVENUE'] = ..."
    if abs(df["REVENUE"].sum() - 66455.93) > 0.05:
        return False, "REVENUE isn't units × price. Multiply df.UNITS by df.PRICE."
    u = ns["units_by_product"]
    if not isinstance(u, pd.Series) or len(u) != 7:
        return False, "units_by_product should have one value per product (7): df.groupby('UPC').UNITS.sum()."
    if int(u.sum()) != 22679 or int(u.max()) != 4690:
        return False, "units_by_product doesn't add up the units of each product. Use .UNITS.sum() after groupby('UPC')."
    if _num(ns["best_upc"]) == 4690:
        return False, "best_upc is 4690: that's the number of units. idxmax() gives the product's UPC."
    if _num(ns["best_upc"]) != 1600027528:
        return False, f"best_upc is {ns['best_upc']!r}. units_by_product.idxmax() gives the UPC with the most units."
    return True, "Correct! Product 1600027528 sold the most (4,690 units), and the store's revenue was $66,455.93."
`,
  },
  {
    id: "s4-before-plot",
    session: "Session 4",
    part: "Before class",
    title: "7. A first chart",
    packages: PLOT,
    data: ["EN/S04_Data_Structures_2/salesCerealsOriginal.csv"],
    setup: CEREAL,
    learn: `
<p>A DataFrame or Series can draw itself with <code>.plot()</code>. The index goes on the horizontal axis. Some kinds of chart:</p>
<pre>s.plot()                         # line (the default)
s.plot(kind='bar')               # bars
s.plot(kind='hist')              # histogram
df[['A', 'B']].plot(figsize=(12, 3))   # two lines, in a wide chart</pre>
<p>To draw a product's sales week by week, use the dates as the index with <code>.set_index('WEEK_END_DATE')</code>.</p>` + CEREAL_LEARN_NOTE,
    statement: `
<p>Draw a line chart of the weekly units sold of product <b>1111085319</b>. The steps are in the code.</p>`,
    starter: "# 1. the rows of product 1111085319, with the dates as the index\none = df.loc[df.UPC == 1111085319].set_index('WEEK_END_DATE')\n\n# 2. a line chart of its UNITS column\n___\n",
    check: H + `
def check(ns, code):
    if _figs() == 0:
        return False, "I don't see a chart yet. Call .plot() on the UNITS column of one."
    if "UNITS" not in code:
        return False, "Plot the UNITS column: one['UNITS'].plot() or one.UNITS.plot()."
    return True, "Correct! Your chart is below the output: weekly sales jump in some weeks, often when the product is in the flyer."
`,
  },
  // ------------------------------------------------------------------ Before: validation
  {
    id: "s4-before-val-hand",
    session: "Session 4",
    part: "Before class",
    title: "8. Validation: solve a case by hand",
    packages: PD,
    learn: `
<p><b>Running is not the same as right.</b> Python tells you about a syntax error or a wrong column name. It says nothing when the logic is wrong: you still get a table, a chart and a wrong decision. Code written by an AI assistant can have exactly this kind of mistake.</p>
<p>The first check is a small case you solve by hand, <b>before</b> running the code. Then you compare the code's answer with yours.</p>
<p>The (s, S) policy: at the end of each week, look at the <b>inventory position</b> = ending inventory + units already ordered but not arrived yet. If it is below <code>s</code>, order <code>S - position</code>. The order arrives <i>lead time</i> weeks later. Unmet demand is backlogged, so the inventory can be negative.</p>`,
    statement: `
<p>Policy: <b>s = 20</b>, <b>S = 50</b>, lead time = <b>2 weeks</b>, initial inventory = <b>40</b>. An order placed at the end of week <i>t</i> arrives at the start of week <i>t</i> + 2.</p>
<table>
<tr><th>Week</th><th>1</th><th>2</th><th>3</th><th>4</th><th>5</th><th>6</th></tr>
<tr><td>Demand</td><td>15</td><td>30</td><td>15</td><td>15</td><td>15</td><td>15</td></tr>
</table>
<p>Work out, week by week, the <b>ending inventory</b> and the <b>quantity ordered</b>. Type your answers in the two lists, one number per week. Week 1 is done for you: 40 - 15 = 25, and 25 is not below 20, so no order.</p>
<p class="tip">Watch out for week 3 (is anything already on the way?) and week 4 (is 20 below 20?).</p>`,
    starter: "# ending inventory of weeks 1 to 6\nexpected_inv = [25, ___, ___, ___, ___, ___]\n\n# quantity ordered at the end of weeks 1 to 6\nexpected_order = [0, ___, ___, ___, ___, ___]\n\nprint(expected_inv)\nprint(expected_order)\n",
    check: H + `
INV = [25, -5, -20, 20, 5, -10]
ORD = [0, 55, 0, 0, 45, 0]
WHY = {
    2: "Week 2: 25 - 30 = -5 (a backlog). The position -5 is below 20, so order 50 - (-5) = 55.",
    3: "Week 3: -5 - 15 = -20. The 55 units ordered in week 2 are still on the way, so the position is -20 + 55 = 35: no new order.",
    4: "Week 4: the 55 units arrive, so -20 + 55 - 15 = 20. 20 is not below 20, so no order.",
    5: "Week 5: 20 - 15 = 5, below 20 with nothing on the way, so order 50 - 5 = 45.",
    6: "Week 6: 5 - 15 = -10. The 45 units are on the way (position 35), so no order.",
}
def check(ns, code):
    for name in ("expected_inv", "expected_order"):
        e = _has(ns, name)
        if e:
            return False, e
        v = ns[name]
        if not isinstance(v, list) or len(v) != 6:
            return False, f"{name} should be a list of 6 numbers, one per week."
    for w in range(6):
        if ns["expected_inv"][w] != INV[w] or ns["expected_order"][w] != ORD[w]:
            return False, f"Week {w + 1} doesn't match yet. Go back to that week and redo it step by step: ending inventory = start + receipt - demand, then position = ending + units on the way."
    return True, "Correct! You now have a known answer to test any simulation against. " + " ".join(WHY.values())
`,
  },
  {
    id: "s4-before-val-compare",
    session: "Session 4",
    part: "Before class",
    title: "9. Validation: test two versions of the code",
    packages: PD,
    setup: VAL_SIM,
    learn: `
<p>Two versions of the simulation are ready: <code>simulate(...)</code>, and <code>simulate_ai(...)</code>, written by an AI assistant from a short description. Both run without any error and return a DataFrame with one row per week and the columns <code>Start_Inv</code>, <code>Receipt</code>, <code>Demand</code>, <code>Ending_Inv</code> and <code>Order</code>.</p>
<pre>result = simulate(demand, init_inv=40, lead_time=2, s=20, S=50)</pre>
<p>Comparing two Series with <code>==</code> gives a Series of True and False, one per row. <code>&amp;</code> combines two of them: True only where both are True.</p>`,
    statement: `
<p>The table <code>case</code> holds the six-week case from step 8: the columns <code>Demand</code>, <code>Expected_Inv</code> and <code>Expected_Order</code>, with the weeks 1 to 6 as the index.</p>
<ol>
<li>Run <code>simulate</code> on <code>case['Demand']</code> with the policy of step 8, and save the result in <code>result</code>.</li>
<li>Make <code>ok</code>: True in the weeks where both <code>Ending_Inv</code> and <code>Order</code> match the expected values.</li>
<li>Do the same with <code>simulate_ai</code>, in <code>result_ai</code> and <code>ok_ai</code>.</li>
</ol>
<p class="tip">One False is enough: stop and look for the reason.</p>`,
    starter: "# 1. the code to test\nresult = simulate(case['Demand'], init_inv=40, lead_time=2, s=20, S=50)\n\n# 2. compare with the answer solved by hand\nok = (result['Ending_Inv'] == case['Expected_Inv'])\nok = ok & (___)\nprint(ok)\n\n# 3. the same for the AI's version\n" + START + "print(ok_ai)\n",
    check: H + `
def check(ns, code):
    for name in ("result", "ok", "result_ai", "ok_ai"):
        e = _has(ns, name)
        if e:
            return False, e
    ok, ok_ai = ns["ok"], ns["ok_ai"]
    if not isinstance(ok, pd.Series) or len(ok) != 6:
        return False, "ok should be a Series with one True or False per week: compare two columns with ==."
    if not bool(ok.all()):
        return False, "ok has a False for the correct code. Check that result uses init_inv=40, lead_time=2, s=20, S=50, and that you compare Order with Expected_Order."
    import re
    ok_lines = " ".join(l for l in code.split("\\n") if re.match(r"\\s*ok\\s*=", l))
    if "['Order']" not in ok_lines and '["Order"]' not in ok_lines and ".Order" not in ok_lines:
        return False, "ok should also compare result['Order'] with case['Expected_Order']."
    if not isinstance(ok_ai, pd.Series) or len(ok_ai) != 6:
        return False, "ok_ai should be a Series with one True or False per week, like ok."
    if "simulate_ai" not in code:
        return False, "Run simulate_ai(...) for result_ai."
    if list(ok_ai.astype(bool)) != [True, True, False, True, False, False]:
        return False, "ok_ai doesn't look right yet. Build it exactly like ok, but from result_ai, with the same policy values."
    return True, "Correct! The AI's version fails in weeks 3, 5 and 6. In week 3 it orders again although 55 units are already on the way: it forgets the orders in transit. Six rows of data catch an error that 52 weeks of results would hide."
`,
  },
  {
    id: "s4-before-val-rules",
    session: "Session 4",
    part: "Before class",
    title: "10. Validation: rules and an extreme case",
    packages: PD,
    data: ["EN/S04_Data_Structures_2/DemandScenarios.csv"],
    setup: VAL_SIM + VAL_DEMAND,
    learn: `
<p>A case solved by hand is one check. Others need no hand calculation at all:</p>
<ul>
<li><b>Rules that always hold.</b> With an order-up-to level S, the stock can never go above S. And no units appear or disappear: initial inventory + everything received - everything demanded = the last ending inventory.</li>
<li><b>Extreme cases with an obvious answer.</b> An empty warehouse and no demand at all: the code should order S once, then nothing.</li>
</ul>
<p><code>(r['Ending_Inv'] &lt;= S).all()</code> is True only if the condition holds in every week. <code>.sum()</code> adds up a column and <code>.iloc[-1]</code> gives its last value.</p>`,
    statement: `
<p>Ready for you: <code>r_ai = simulate_ai(demand, 27, 2, 25, 70)</code>, the AI's version run on 52 weeks of demand (<code>demand</code>), with initial inventory 27, lead time 2, s = 25 and S = 70.</p>
<ol>
<li><code>stock_ok</code>: is <code>Ending_Inv</code> at most 70 in every week?</li>
<li><code>balance_ok</code>: is 27 + total <code>Receipt</code> - total <code>Demand</code> equal to the last <code>Ending_Inv</code>?</li>
<li><code>extreme_ok</code>: run <code>simulate_ai([0] * 10, 0, 2, 20, 50)</code> (10 weeks, no demand, empty warehouse, s = 20, S = 50). Does it order exactly 50 units in total?</li>
</ol>`,
    starter: "S = 70\n\n# 1. stock never above S\nstock_ok = (r_ai['Ending_Inv'] <= S).all()\n\n# 2. units balance\nbalance_ok = 27 + r_ai['Receipt'].sum() - ___ == ___\n\n# 3. extreme case\nr_ext = simulate_ai([0] * 10, 0, 2, 20, 50)\n" + START + "\nprint(stock_ok, balance_ok, extreme_ok)\n",
    check: H + `
def check(ns, code):
    for name in ("stock_ok", "balance_ok", "extreme_ok"):
        e = _has(ns, name)
        if e:
            return False, e
    got = [bool(ns[n]) for n in ("stock_ok", "balance_ok", "extreme_ok")]
    if got[0]:
        return False, "stock_ok should be False here: the AI's version goes above 70 in some weeks. Compare r_ai['Ending_Inv'] with S and add .all()."
    if not got[1]:
        return False, "balance_ok should be True: 27 + r_ai['Receipt'].sum() - r_ai['Demand'].sum() == r_ai['Ending_Inv'].iloc[-1]."
    if got[2]:
        return False, "extreme_ok should be False: add up r_ext['Order'] with .sum() and compare it with 50."
    if "r_ext[" not in code:
        return False, "Use r_ext for the extreme case: extreme_ok = r_ext['Order'].sum() == 50."
    return True, "Correct! Two of the three checks catch the AI's mistake: its stock goes above S, and in the empty warehouse it keeps ordering. Units still balance, so no single check catches everything."
`,
  },
  {
    id: "s4-before-val-sense",
    session: "Session 4",
    part: "Before class",
    title: "11. Validation: does it make business sense?",
    packages: PD,
    data: ["EN/S04_Data_Structures_2/DemandScenarios.csv"],
    setup: VAL_SIM + VAL_DEMAND,
    learn: `
<p>The last check asks whether the results behave like the business. A higher reorder point <code>s</code> means ordering earlier, so it should give <b>more stock</b> and <b>fewer weeks short</b>. If your simulation says the opposite, stop.</p>
<p>Two useful columns from a result <code>r</code>:</p>
<pre>stock = r['Ending_Inv'].clip(lower=0)    # units in stock, 0 when backlogged
weeks_short = (r['Ending_Inv'] &lt; 0).sum()  # how many weeks with a backlog</pre>`,
    statement: `
<p>Run the correct <code>simulate</code> on the 52 weeks of <code>demand</code>, with initial inventory 27 and lead time 2, for <b>s = 15, 20, 25, 30, 35</b>, each time with <b>S = s + 45</b>.</p>
<p>For each s, add a row to <code>rows</code> with the average stock and the number of weeks short. Then <code>sense</code> turns the rows into a DataFrame.</p>`,
    starter: "rows = []\nfor s in [15, 20, 25, 30, 35]:\n    r = simulate(demand, 27, 2, s, s + 45)\n    avg_stock = r['Ending_Inv'].clip(lower=0).mean()\n    weeks_short = ___\n    rows.append([s, round(avg_stock, 1), weeks_short])\n\nsense = pd.DataFrame(rows, columns=['s', 'Avg stock', 'Weeks short']).set_index('s')\nprint(sense)\n",
    check: H + `
def check(ns, code):
    e = _has(ns, "sense")
    if e:
        return False, e
    d = ns["sense"]
    if not isinstance(d, pd.DataFrame) or list(d.index) != [15, 20, 25, 30, 35]:
        return False, "sense should be a DataFrame with s = 15, 20, 25, 30, 35 as its index."
    for col in ("Avg stock", "Weeks short"):
        if col not in d.columns:
            return False, f"sense needs a column named {col!r}."
    if [round(float(x), 1) for x in d["Avg stock"]] != [12.6, 16.0, 19.9, 24.3, 29.0]:
        return False, "The average stock doesn't match yet. Use S = s + 45, initial inventory 27 and lead time 2, and average r['Ending_Inv'].clip(lower=0)."
    if [int(x) for x in d["Weeks short"]] != [18, 13, 7, 4, 2]:
        return False, "Weeks short doesn't match yet. Count the weeks with a negative ending inventory: (r['Ending_Inv'] < 0).sum()."
    return True, "Correct! As s goes up from 15 to 35, the average stock rises from 12.6 to 29.0 and the weeks short fall from 18 to 2: the simulation behaves like the business. Together, the four checks catch most mistakes, including the ones that look like good news."
`,
  },
  // ------------------------------------------------------------------ During
  {
    id: "s4-d-read",
    session: "Session 4",
    part: "During class",
    title: "Ex 0. Read the inventory data",
    packages: PD,
    data: ["EN/S04_Data_Structures_2/InvPolicy.csv"],
    statement: `
<p>You'll compare two inventory policies, <b>P1</b> and <b>P2</b>, over the next 52 weeks of demand. The file <code>InvPolicy.csv</code> has, for each week and policy, the inventory at the end of the week (<code>P1_Ending_Inv</code>, <code>P2_Ending_Inv</code>) and the quantity ordered that week (<code>P1_Order</code>, <code>P2_Order</code>). A negative inventory means a backlog: demand that couldn't be served yet.</p>
<p>Read the file into <code>df_inv</code>, with the column <code>'Week'</code> as the index. Then print the first 10 rows.</p>
<p class="tip">Hint: the <code>index_col</code> parameter of <code>pd.read_csv()</code> sets the index column.</p>`,
    starter: "import pandas as pd\n\n" + START + "print(df_inv.head(10))\n",
    check: H + `
def check(ns, code):
    e = _has(ns, "df_inv")
    if e:
        return False, e
    d = ns["df_inv"]
    if not isinstance(d, pd.DataFrame):
        return False, "df_inv should be a DataFrame from pd.read_csv(...)."
    if "Week" in d.columns:
        return False, "Week is still a column. Add index_col='Week' to read_csv."
    if d.index.name != "Week" or len(d) != 52:
        return False, f"df_inv has {len(d)} rows and index {d.index.name!r}. Read 'InvPolicy.csv' with index_col='Week'."
    return True, "Correct! 52 weeks, with 4 columns for the two policies."
`,
  },
  {
    id: "s4-d-inventory",
    session: "Session 4",
    part: "During class",
    title: "Ex 1.1 Average inventory and shortages",
    packages: PD,
    data: ["EN/S04_Data_Structures_2/InvPolicy.csv"],
    setup: INV,
    statement: `
<p>For each policy, compute:</p>
<ul>
<li><b>average physical inventory</b> (<code>avg_inv_P1</code>, <code>avg_inv_P2</code>): the average ending inventory, counting a negative inventory (a backlog) as zero;</li>
<li><b>number of weeks with a shortage</b> (<code>n_short_P1</code>, <code>n_short_P2</code>): weeks with a negative ending inventory.</li>
</ul>
<p class="tip">Hints: <code>df_inv['P1_Ending_Inv'].clip(lower=0)</code> turns every negative value into 0. <code>(df_inv['P1_Ending_Inv'] &lt; 0)</code> is True in the weeks with a shortage, and <code>.sum()</code> counts the True values.</p>
<p class="tip">Ready for you: <code>df_inv</code> from Exercise 0 is already loaded.</p>`,
    starter: START + "print('Average physical inventory: P1', round(avg_inv_P1, 2), '| P2', round(avg_inv_P2, 2))\nprint('Weeks with a shortage: P1', n_short_P1, '| P2', n_short_P2)\n",
    check: H + `
def check(ns, code):
    for n in ["avg_inv_P1", "avg_inv_P2", "n_short_P1", "n_short_P2"]:
        e = _has(ns, n)
        if e:
            return False, e
    for pol, exp, plain in [("P1", 12.60, ns["df_inv"]["P1_Ending_Inv"].mean()), ("P2", 11.96, ns["df_inv"]["P2_Ending_Inv"].mean())]:
        v = ns["avg_inv_" + pol]
        if _close(v, plain, 0.0001):
            return False, f"avg_inv_{pol} is {round(_num(v), 2)}: negative inventories are still counted. Use .clip(lower=0) before .mean()."
        if not _close(v, exp, 0.001):
            return False, f"avg_inv_{pol} is {v!r}, but about {exp} was expected."
    for pol, exp in [("P1", 14), ("P2", 7)]:
        v = _num(ns["n_short_" + pol])
        if v != exp:
            return False, f"n_short_{pol} is {ns['n_short_' + pol]!r}. Count the weeks where {pol}_Ending_Inv is below 0."
    return True, "Correct! P1 keeps a bit more stock (12.60 vs 11.96) but has twice as many weeks with a shortage (14 vs 7)."
`,
  },
  {
    id: "s4-d-orders",
    session: "Session 4",
    part: "During class",
    title: "Ex 1.2 Number and size of orders",
    packages: PD,
    data: ["EN/S04_Data_Structures_2/InvPolicy.csv"],
    setup: INV,
    statement: `
<p>For each policy, compute:</p>
<ul>
<li><b>number of orders</b> (<code>n_orders_P1</code>, <code>n_orders_P2</code>): weeks with an order quantity above 0;</li>
<li><b>average order quantity</b> (<code>avg_order_P1</code>, <code>avg_order_P2</code>): the average quantity of the weeks when an order was placed (leave out the weeks with 0).</li>
</ul>
<p class="tip">Hint: <code>df_inv['P1_Order'].loc[df_inv['P1_Order'] &gt; 0]</code> keeps only the weeks with an order.</p>
<p class="tip">Ready for you: <code>df_inv</code> from Exercise 0 is already loaded.</p>`,
    starter: START + "print('Number of orders: P1', n_orders_P1, '| P2', n_orders_P2)\nprint('Average order quantity: P1', round(avg_order_P1, 2), '| P2', round(avg_order_P2, 2))\n",
    check: H + `
def check(ns, code):
    for n in ["n_orders_P1", "n_orders_P2", "avg_order_P1", "avg_order_P2"]:
        e = _has(ns, n)
        if e:
            return False, e
    for pol, exp in [("P1", 16), ("P2", 27)]:
        if _num(ns["n_orders_" + pol]) == 52:
            return False, f"n_orders_{pol} is 52: that counts every week. Count only the weeks with {pol}_Order > 0."
        if _num(ns["n_orders_" + pol]) != exp:
            return False, f"n_orders_{pol} is {ns['n_orders_' + pol]!r}. Count the weeks where {pol}_Order is above 0."
    for pol, exp, plain in [("P1", 60.19, ns["df_inv"]["P1_Order"].mean()), ("P2", 36.63, ns["df_inv"]["P2_Order"].mean())]:
        v = ns["avg_order_" + pol]
        if _close(v, plain, 0.0001):
            return False, f"avg_order_{pol} is {round(_num(v), 2)}: the weeks without an order (0) are included. Keep only the orders above 0 before .mean()."
        if not _close(v, exp, 0.001):
            return False, f"avg_order_{pol} is {v!r}, but about {exp} was expected."
    return True, "Correct! P1 orders 16 times, about 60 units each; P2 orders 27 times, about 37 units each."
`,
  },
  {
    id: "s4-d-plots",
    session: "Session 4",
    part: "During class",
    title: "Ex 2. Charts of the inventory levels",
    packages: ["pandas", "matplotlib", "scipy"],
    data: ["EN/S04_Data_Structures_2/InvPolicy.csv"],
    setup: INV,
    statement: `
<p>Draw the ending inventory of both policies (columns <code>['P1_Ending_Inv', 'P2_Ending_Inv']</code>) for the <b>first 36 weeks</b>, as three charts:</p>
<ol>
<li>a bar chart, with <code>figsize=(12, 4)</code>;</li>
<li>a box plot (<code>kind='box'</code>);</li>
<li>a density plot (<code>kind='density'</code>).</li>
</ol>
<p class="tip">Hint: <code>df_inv[:36]</code> keeps the first 36 rows, and <code>[['P1_Ending_Inv', 'P2_Ending_Inv']]</code> keeps the two columns. Store that in a variable first, then call <code>.plot(...)</code> on it three times. The density plot takes a few seconds the first time.</p>
<p class="tip">Ready for you: <code>df_inv</code> from Exercise 0 is already loaded.</p>`,
    starter: START,
    check: H + `
def check(ns, code):
    n = _figs()
    if n < 3:
        return False, f"I see {n} chart(s), but 3 are needed: a bar chart, a box plot and a density plot."
    for kind in ["bar", "box", "density"]:
        if kind not in code:
            return False, f"I don't see the {kind} chart. Use .plot(kind='{kind}')."
    if "36" not in code:
        return False, "Use only the first 36 weeks: df_inv[:36]."
    return True, "Correct! Your three charts are below the output. P2's inventory stays in a narrower range."
`,
  },
  {
    id: "s4-d-cost",
    session: "Session 4",
    part: "During class",
    title: "Ex 3. Inventory cost of each week",
    packages: PD,
    data: ["EN/S04_Data_Structures_2/InvPolicy.csv"],
    setup: INV,
    statement: `
<p>The inventory management cost of a week is the sum of:</p>
<ul>
<li><b>holding cost</b>: $5 per unit in stock at the end of the week (only if the inventory is positive);</li>
<li><b>shortage cost</b>: $15 per unit of backlog at the end of the week (only if the inventory is negative);</li>
<li><b>ordering cost</b>: $150 if an order is placed that week, whatever its size.</li>
</ul>
<p>Add the columns <code>P1_Cost</code> and <code>P2_Cost</code> to <code>df_inv</code> with each week's cost under each policy.</p>
<p class="tip">Hints: <code>.clip(lower=0)</code> keeps the stock, and <code>.clip(upper=0).abs()</code> gives the backlog as a positive number. <code>(df_inv['P1_Order'] &gt; 0) * ordering_cost</code> is 150 in the weeks with an order and 0 otherwise. Compute P1 first, then copy and change it for P2.</p>
<p class="tip">Ready for you: <code>df_inv</code> from Exercise 0 is already loaded.</p>`,
    starter: "holding_cost = 5      # $ per unit in stock at the end of a week\nshortage_cost = 15    # $ per unit of backlog at the end of a week\nordering_cost = 150   # $ per order\n\n" + START + "print('Total cost: P1 $', df_inv['P1_Cost'].sum(), '| P2 $', df_inv['P2_Cost'].sum())\nprint(df_inv.tail(10))\n",
    check: H + `
def check(ns, code):
    d = ns.get("df_inv")
    if not isinstance(d, pd.DataFrame):
        return False, "I can't find df_inv."
    for pol, exp in [("P1", 8360), ("P2", 7760)]:
        col = pol + "_Cost"
        if col not in d.columns:
            return False, f"df_inv has no column {col} yet."
        e = d[pol + "_Ending_Inv"]; o = d[pol + "_Order"]
        hold = e.clip(lower=0) * 5; short = e.clip(upper=0).abs() * 15; order = (o > 0) * 150
        got = d[col].astype(float)
        if abs(got.sum() - exp) < 0.01 and (got - (hold + short + order)).abs().max() < 0.01:
            continue
        if (got - (hold + order + e.clip(upper=0) * 15)).abs().max() < 0.01:
            return False, f"{col}: the shortage cost is negative. Use .abs() on the backlog, or multiply by -1."
        if (got - (hold + short + o * 150)).abs().max() < 0.01:
            return False, f"{col}: the ordering cost is $150 per order, not per unit. Use ({pol}_Order > 0) * ordering_cost."
        if (got - (e * 5 + order)).abs().max() < 0.01 or (got - (e.abs() * 5 + order)).abs().max() < 0.01:
            return False, f"{col}: holding and shortage costs use different rates. Split the inventory with clip(lower=0) and clip(upper=0)."
        if (got - (hold + short)).abs().max() < 0.01:
            return False, f"{col} is missing the ordering cost: $150 in the weeks with an order."
        return False, f"{col} adds up to {round(got.sum(), 2)}, but {exp} was expected. Check each of the three costs."
    return True, "Correct! P1 costs $8,360 and P2 costs $7,760 over the year, so P2 is the cheaper policy, despite ordering more often."
`,
  },
  // ------------------------------------------------------------------ After: Bass model
  {
    id: "s4-a-bass-df",
    session: "Session 4",
    part: "After class",
    title: "A · Ex 1 Bass model in a DataFrame",
    packages: PD,
    statement: `
<p>In Session 2, you wrote the Bass diffusion model. The cumulative probability that a customer has adopted the product by time t is F(t), and the probability of adopting at time t is f(t). With a market of m customers, the adoptions in period t are s(t) = m × f(t), and the cumulative adoptions are S(t) = m × F(t). The two functions are in the code.</p>
<p>The parameters m, p and q for the iPhone come from Ashokan, Zenarosa and He (2018), <i>Diffusion model for the adoption of smartphone brands under competitive pricing</i>.</p>
<p>Fill the DataFrame <code>bass_df</code> for the first <b>40 quarters</b> (t = 0 to 39) with four columns: <code>ft</code>, <code>Ft</code>, <code>st</code> and <code>St</code>.</p>
<p class="tip">Hints: <code>[Bass_probability_ft(p, q, t) for t in bass_df.index]</code> gives the ft values. Then <code>m * bass_df['ft']</code> multiplies the whole column at once.</p>`,
    starter: "import pandas as pd\n" + BASS_FUN + "\nbass_df = pd.DataFrame(index=list(range(40)))\nbass_df.index.name = 'Quarter'\n\n" + START + "print(bass_df)\n",
    check: H + BASS_FUN + `
def check(ns, code):
    b = ns.get("bass_df")
    if not isinstance(b, pd.DataFrame):
        return False, "I can't find the DataFrame bass_df."
    if len(b) != 40:
        return False, f"bass_df has {len(b)} rows; it should have 40 quarters (index 0 to 39)."
    for col in ["ft", "Ft", "st", "St"]:
        if col not in b.columns:
            return False, f"bass_df has no column {col!r} yet."
    for t in [0, 1, 20, 39]:
        exp = {"ft": Bass_probability_ft(p, q, t), "Ft": Bass_cumulative_probability_Ft(p, q, t)}
        exp["st"] = m * exp["ft"]; exp["St"] = m * exp["Ft"]
        for col, e in exp.items():
            v = _num(b[col].iloc[t])
            if v is None or abs(v - e) > 1e-6 * max(1, abs(e)):
                if col in ("st", "St") and v is not None and abs(v - exp[col.lower() if col == "St" else "ft"]) < 1e-9:
                    return False, f"{col} should be m times the probability."
                return False, f"bass_df['{col}'] in quarter {t} is {v}, but {e:.6f} was expected."
    return True, "Correct! The model predicts 4.1 million phones in the first quarter and 1,288 million in total by quarter 39."
`,
  },
  {
    id: "s4-a-bass-plot",
    session: "Session 4",
    part: "After class",
    title: "A · Ex 2 Plot the model",
    packages: PLOT,
    setup: BASS_DF,
    statement: `
<p>Draw two charts from <code>bass_df</code>:</p>
<ol>
<li>the columns <code>['ft', 'Ft']</code> together in a line chart (<code>kind='line'</code>);</li>
<li>the columns <code>['st', 'St']</code> together in a bar chart (<code>kind='bar'</code>).</li>
</ol>
<p>Use <code>figsize=(12, 4)</code> for both.</p>
<p class="tip">Ready for you: <code>bass_df</code> from Exercise 1 is already filled.</p>`,
    starter: START,
    check: H + `
def check(ns, code):
    n = _figs()
    if n < 2:
        return False, f"I see {n} chart(s), but 2 are needed: one line chart and one bar chart."
    if "bar" not in code:
        return False, "Draw st and St as a bar chart: kind='bar'."
    if "st" not in code or "ft" not in code:
        return False, "Plot the columns ['ft', 'Ft'] and ['st', 'St']."
    return True, "Correct! Your charts are below. Adoptions per quarter (st) keep rising, while the total (St) bends into an S shape."
`,
  },
  {
    id: "s4-a-bass-actual",
    session: "Session 4",
    part: "After class",
    title: "A · Ex 3 Compare with the actual sales",
    packages: PD,
    data: ["EN/S04_Data_Structures_2/iphone_quarter_sales.csv"],
    setup: BASS_DF,
    statement: `
<p>The file <code>iphone_quarter_sales.csv</code> has the actual iPhone sales (in millions) of the first 40 quarters, from Q2 2007. The code reads it into <code>actual_sales</code>, with the same index <code>Quarter</code> as <code>bass_df</code>.</p>
<p>Add three columns to <code>bass_df</code>:</p>
<ul>
<li><code>'Actual'</code>: the actual sales, from <code>actual_sales['Sales']</code>;</li>
<li><code>'CumulativeActual'</code>: the total actual sales from the first quarter up to each quarter;</li>
<li><code>'PError'</code>: the percentage error of the model, relative to the actual sales: (Actual − st) / Actual.</li>
</ul>
<p class="tip">Hint: <code>.cumsum()</code> gives the running total of a column.</p>
<p class="tip">Ready for you: <code>bass_df</code> from Exercise 1 is already filled.</p>`,
    starter: "actual_sales = pd.read_csv('iphone_quarter_sales.csv', index_col='Quarter')\nprint(actual_sales.head())\n\n" + START + "print(bass_df[['st', 'Actual', 'CumulativeActual', 'PError']])\n",
    check: H + `
def check(ns, code):
    b = ns.get("bass_df")
    if not isinstance(b, pd.DataFrame):
        return False, "I can't find bass_df."
    for col in ["Actual", "CumulativeActual", "PError"]:
        if col not in b.columns:
            return False, f"bass_df has no column {col!r} yet."
    a = pd.read_csv("iphone_quarter_sales.csv", index_col="Quarter")["Sales"]
    if (b["Actual"].astype(float) - a).abs().max() > 1e-9:
        return False, "Actual doesn't match actual_sales['Sales']."
    if (b["CumulativeActual"].astype(float) - a.cumsum()).abs().max() > 1e-6:
        return False, "CumulativeActual should be the running total of Actual: bass_df['Actual'].cumsum()."
    pe = b["PError"].astype(float)
    if (pe - (a - b["st"]) / b["st"]).abs().max() < 1e-9:
        return False, "PError divides by st. The error is relative to the actual sales: divide by Actual."
    if (pe - (b["st"] - a) / a).abs().max() < 1e-9:
        return False, "PError has the wrong sign: it's (Actual − st) / Actual."
    if (pe - (a - b["st"]) / a).abs().max() > 1e-9:
        return False, "PError should be (Actual − st) / Actual for each quarter."
    return True, "Correct! In total, 1,163 million iPhones were sold in 40 quarters. The model is far off in the first quarters and within 25% at the end."
`,
  },
  {
    id: "s4-a-bass-dates",
    session: "Session 4",
    part: "After class",
    title: "A · Ex 4 Dates as the index",
    packages: PLOT,
    data: ["EN/S04_Data_Structures_2/iphone_quarter_sales.csv"],
    setup: BASS_ACT,
    statement: `
<p>The code makes a list of dates, the last day of each of the 40 quarters, starting with 30 June 2007.</p>
<ol>
<li>Replace the index of <code>bass_df</code> with <code>quarter_index_date</code>.</li>
<li>Then draw three charts with <code>figsize=(12, 4)</code>: <code>['St', 'CumulativeActual']</code> as lines, <code>['st', 'Actual']</code> as lines, and <code>['PError']</code> as bars.</li>
</ol>
<p class="tip">Hint: <code>bass_df.index = quarter_index_date</code> replaces the index. The charts then show dates on the horizontal axis.</p>
<p class="tip">Ready for you: <code>bass_df</code> from Exercise 3, with the actual sales, is already filled.</p>`,
    starter: "quarter_index_date = pd.date_range('2007-06-30', periods=40, freq='QE')   # 'QE' = quarter end\nprint(quarter_index_date[:4])\n\n" + START,
    check: H + `
def check(ns, code):
    b = ns.get("bass_df")
    if not isinstance(b, pd.DataFrame):
        return False, "I can't find bass_df."
    if not isinstance(b.index, pd.DatetimeIndex):
        return False, "The index of bass_df is still the quarter number. Replace it: bass_df.index = quarter_index_date."
    if str(b.index[0].date()) != "2007-06-30" or len(b) != 40:
        return False, "The index should be the 40 quarter-end dates, from 2007-06-30."
    n = _figs()
    if n < 3:
        return False, f"I see {n} chart(s), but 3 are needed."
    if "bar" not in code:
        return False, "Draw PError as a bar chart: kind='bar'."
    return True, "Correct! Your charts are below. The model is slow at first, then follows the real sales quite well from 2012."
`,
  },
  // ------------------------------------------------------------------ After: preprocessing
  {
    id: "s4-p-types",
    session: "Session 4",
    part: "After class",
    title: "B · Ex 1 Fix the column types",
    packages: PD,
    data: ["EN/S04_Data_Structures_2/day-case-waiting-times.csv"],
    statement: WT_TABLE + `
<p>The code reads the file into <code>df_WT</code>. Look at the types it prints: <code>quarter_ending</code> is text, and some patient counts are text too, because <code>--</code> is written where there's no data.</p>
<ol>
<li>Turn <code>quarter_ending</code> into dates. The dates look like <code>30-Jun-07</code>, which is the format <code>'%d-%b-%y'</code>.</li>
<li>Turn each of the <b>last 7 columns</b> into numbers, with <code>--</code> becoming a missing value (NaN).</li>
</ol>
<p class="tip">Hints: <code>pd.to_datetime(column, format='%d-%b-%y')</code> and <code>pd.to_numeric(column, errors='coerce', downcast='float')</code>. <code>errors='coerce'</code> turns anything that isn't a number into NaN. <code>df_WT.columns[-7:]</code> gives the names of the last 7 columns, so you can loop over them.</p>
<p class="tip">The file writes large numbers with a comma, like 1,023. <code>thousands=','</code> in <code>read_csv</code> reads them correctly.</p>`,
    starter: "import pandas as pd\n\ndf_WT = pd.read_csv('day-case-waiting-times.csv', thousands=',')\nprint(df_WT.head())\nprint(df_WT.dtypes)\n\n" + START + "print(df_WT.dtypes)\n",
    check: H + `
def check(ns, code):
    d = ns.get("df_WT")
    if not isinstance(d, pd.DataFrame):
        return False, "I can't find df_WT."
    if not pd.api.types.is_datetime64_any_dtype(d["quarter_ending"]):
        return False, "quarter_ending isn't dates yet. Use pd.to_datetime(df_WT['quarter_ending'], format='%d-%b-%y')."
    bad = [c for c in d.columns[-7:] if not pd.api.types.is_numeric_dtype(d[c])]
    if bad:
        return False, f"These columns are still not numbers: {', '.join(bad)}. Use pd.to_numeric(..., errors='coerce') on each of the last 7 columns."
    if d["0-6_weeks"].max() < 1000:
        return False, "Numbers like 1,023 became missing. Read the file with thousands=','."
    return True, "Correct! The dates are dates, and the 7 patient counts are numbers, with NaN where there was no data."
`,
  },
  {
    id: "s4-p-missing",
    session: "Session 4",
    part: "After class",
    title: "B · Ex 2 Count and fill missing values",
    packages: PD,
    data: ["EN/S04_Data_Structures_2/day-case-waiting-times.csv"],
    setup: wt(2),
    statement: WT_TABLE + `
<ol>
<li>Store in <code>n_missing</code> the total number of missing values in <code>df_WT</code>.</li>
<li>A missing value here means no patient was in that waiting band. Replace the missing values of the last 7 columns with 0, and keep the change in <code>df_WT</code>.</li>
</ol>
<p class="tip">Hints: <code>df_WT.isna().sum()</code> counts the missing values of each column, and a second <code>.sum()</code> adds them up. <code>df_WT[cols] = df_WT[cols].fillna(0)</code> fills the columns <code>cols</code>.</p>
<p class="tip">Ready for you: <code>df_WT</code> from Exercise 1, with the right types, is already loaded.</p>`,
    starter: "print(df_WT.isna().sum())\n\n" + START + "print('Missing values before filling:', n_missing)\nprint('Missing values now:', df_WT.isna().sum().sum())\n",
    check: H + `
def check(ns, code):
    e = _has(ns, "n_missing")
    if e:
        return False, e
    d = ns["df_WT"]
    if _num(ns["n_missing"]) == 0:
        return False, "n_missing is 0: count the missing values before you fill them."
    if _num(ns["n_missing"]) != 9455:
        return False, f"n_missing is {ns['n_missing']!r}. df_WT.isna().sum().sum() adds up all the missing values."
    left = int(d[d.columns[-7:]].isna().sum().sum())
    if left:
        return False, f"There are still {left} missing values in the last 7 columns. Assign the result back: df_WT[cols] = df_WT[cols].fillna(0)."
    return True, "Correct! 9,455 missing values, now all replaced with 0."
`,
  },
  {
    id: "s4-p-merge",
    session: "Session 4",
    part: "After class",
    title: "B · Ex 3 Merge two columns",
    packages: PD,
    data: ["EN/S04_Data_Structures_2/day-case-waiting-times.csv"],
    setup: wt(3),
    statement: WT_TABLE + `
<p>Some quarters recorded the 26 to 52 weeks band in <code>&gt;26-52_weeks</code> and others in <code>&gt;26-30_weeks</code>. Merge them:</p>
<ol>
<li>put the larger of the two values of each row in <code>&gt;26-52_weeks</code>;</li>
<li>remove the column <code>&gt;26-30_weeks</code>.</li>
</ol>
<p class="tip">Hints: <code>df_WT[['col1', 'col2']].max(axis=1)</code> gives the larger value of each row (<code>axis=1</code> means across the columns). <code>df_WT = df_WT.drop(columns='...')</code> removes a column.</p>
<p class="tip">Ready for you: <code>df_WT</code> from Exercise 2 is already loaded.</p>`,
    starter: START + "print(df_WT.columns.tolist())\nprint(df_WT['>26-52_weeks'].sum())\n",
    check: H + `
def check(ns, code):
    d = ns["df_WT"]
    if ">26-30_weeks" in d.columns:
        if (d[">26-52_weeks"] >= d[">26-30_weeks"]).all() and d[">26-52_weeks"].sum() > 0:
            return False, "The values are merged, but the column >26-30_weeks is still there. Remove it with df_WT = df_WT.drop(columns='>26-30_weeks')."
        return False, "Put the larger of the two values in >26-52_weeks, then remove >26-30_weeks."
    if abs(float(d[">26-52_weeks"].sum()) - 79631) > 1:
        return False, f"The total of >26-52_weeks is {float(d['>26-52_weeks'].sum()):.0f}. It should be the larger of the two columns in each row, before dropping >26-30_weeks."
    return True, "Correct! One column for 26 to 52 weeks, and the duplicate is gone."
`,
  },
  {
    id: "s4-p-total",
    session: "Session 4",
    part: "After class",
    title: "B · Ex 4 Total patients and a histogram",
    packages: PLOT,
    data: ["EN/S04_Data_Structures_2/day-case-waiting-times.csv"],
    setup: wt(4),
    statement: WT_TABLE + `
<p>Add a column <code>'total_patients'</code> with the number of patients of each row: the sum of the <b>last 6 columns</b> (the six waiting bands). Then draw a histogram of this column.</p>
<p class="tip">Hints: <code>df_WT[df_WT.columns[-6:]].sum(axis=1)</code> adds up the last 6 columns of each row. <code>.plot(kind='hist')</code> draws a histogram.</p>
<p class="tip">Ready for you: <code>df_WT</code> from Exercise 3 is already loaded.</p>`,
    starter: START + "print(df_WT['total_patients'].describe())\n",
    check: H + `
def check(ns, code):
    d = ns["df_WT"]
    if "total_patients" not in d.columns:
        return False, "df_WT has no column total_patients yet."
    t = float(d["total_patients"].sum())
    if abs(t - 1735182) > 2:
        return False, f"The total of total_patients is {t:.0f}, but 1,735,182 was expected. Sum the last 6 columns with axis=1."
    if _figs() == 0:
        return False, "The column is right. Now draw its histogram: df_WT['total_patients'].plot(kind='hist')."
    return True, "Correct! Most rows have few patients and a few rows have many: the histogram is skewed to the right."
`,
  },
  {
    id: "s4-p-skew",
    session: "Session 4",
    part: "After class",
    title: "B · Ex 5 Skewness",
    packages: PD,
    data: ["EN/S04_Data_Structures_2/day-case-waiting-times.csv"],
    setup: wt(5),
    statement: WT_TABLE + `
<p>Compute the skewness of <code>total_patients</code> and store it in <code>skew</code>:</p>
<p class="f">Skewness = 3 × (mean − median) / standard deviation</p>
<p class="tip">Hint: a column has the methods <code>.mean()</code>, <code>.median()</code> and <code>.std()</code>.</p>
<p class="tip">Ready for you: <code>df_WT</code> from Exercise 4, with <code>total_patients</code>, is already loaded.</p>`,
    starter: START + "print('Skewness:', skew)\n",
    check: H + `
def check(ns, code):
    e = _has(ns, "skew")
    if e:
        return False, e
    s = _num(ns["skew"])
    tp = ns["df_WT"]["total_patients"]
    if s is not None and abs(s - (tp.mean() - tp.median()) / tp.std()) < 1e-6:
        return False, "skew is missing the factor 3: 3 × (mean − median) / std."
    if s is not None and abs(s - 3 * (tp.mean() - tp.median())) < 1e-3:
        return False, "Divide by the standard deviation, .std()."
    if not _close(s, 1.1509, 0.001):
        return False, f"skew is {ns['skew']!r}, but about 1.151 was expected. Use brackets: 3 * (mean - median) / std."
    return True, "Correct! The skewness is about 1.15: the mean (394) is much larger than the median (166)."
`,
  },
  {
    id: "s4-p-log",
    session: "Session 4",
    part: "After class",
    title: "B · Ex 6 Log transformation",
    packages: PLOT,
    data: ["EN/S04_Data_Structures_2/day-case-waiting-times.csv"],
    setup: wt(5),
    statement: WT_TABLE + `
<p>A log transformation makes skewed data more balanced. Add a column <code>'log_total_patients'</code> with log(x + 1) of <code>total_patients</code> (the + 1 avoids log(0)), then draw its histogram.</p>
<p class="tip">Hints: <code>import math</code>, then a list comprehension with <code>math.log(x + 1)</code> over the column. Draw with <code>.plot(kind='hist')</code>.</p>
<p class="tip">Ready for you: <code>df_WT</code> from Exercise 4, with <code>total_patients</code>, is already loaded.</p>`,
    starter: START + "print(df_WT[['total_patients', 'log_total_patients']].describe())\n",
    check: H + `
def check(ns, code):
    import math
    d = ns["df_WT"]
    if "log_total_patients" not in d.columns:
        return False, "df_WT has no column log_total_patients yet."
    lg = d["log_total_patients"].astype(float)
    tp = d["total_patients"].astype(float)
    if (lg - tp.map(lambda x: math.log(x) if x > 0 else float("-inf"))).abs().replace(float("inf"), 0).max() < 1e-9 and (tp == 0).any():
        return False, "Use log(x + 1), not log(x): some rows have 0 patients."
    if (lg - tp.map(lambda x: math.log10(x + 1))).abs().max() < 1e-6:
        return False, "math.log10 is the base-10 log. Use math.log(x + 1), the natural log."
    if (lg - tp.map(lambda x: math.log(x + 1))).abs().max() > 1e-4:
        return False, "log_total_patients should be math.log(x + 1) for each value x of total_patients."
    if _figs() == 0:
        return False, "The column is right. Now draw its histogram with .plot(kind='hist')."
    return True, "Correct! After the log, the histogram is much more balanced."
`,
  },
  {
    id: "s4-p-dummies",
    session: "Session 4",
    part: "After class",
    title: "B · Ex 7 Dummy variables",
    packages: PD,
    data: ["EN/S04_Data_Structures_2/day-case-waiting-times.csv"],
    setup: wt(6),
    statement: WT_TABLE + `
<p>Before a category such as <code>program</code> can be used in a predictive model, it's turned into <b>dummy variables</b>: columns of 0 and 1, one per category. With k categories, k − 1 dummies are enough (the first category is the one where all dummies are 0).</p>
<ol>
<li>Make <code>df_dummies</code> with the k − 1 dummy columns of <code>program</code>, as 0 and 1.</li>
<li>Add them to <code>df_WT</code>.</li>
</ol>
<p class="tip">Hints: <code>pd.get_dummies(df_WT['program'], drop_first=True, dtype=int)</code> makes the dummies (<code>drop_first=True</code> leaves out the first category). <code>df_WT = df_WT.join(df_dummies)</code> adds them as new columns.</p>
<p class="tip">Ready for you: <code>df_WT</code> from Exercise 6 is already loaded.</p>`,
    starter: "print(df_WT['program'].unique())\n\n" + START + "print(df_dummies.sum())\nprint(df_WT.columns.tolist())\n",
    check: H + `
def check(ns, code):
    e = _has(ns, "df_dummies")
    if e:
        return False, e
    dm = ns["df_dummies"]
    cols = list(dm.columns)
    if len(cols) == 4:
        return False, "df_dummies has 4 columns: with 4 categories, 3 are enough. Add drop_first=True."
    if sorted(cols) != ["Elderly Care", "Maternity & Child Health", "Mental Health"]:
        return False, f"df_dummies has the columns {cols}. Use pd.get_dummies(df_WT['program'], drop_first=True)."
    if [int(x) for x in dm.sum()] != [48, 1, 4]:
        return False, "The dummy columns don't match the program column."
    d = ns["df_WT"]
    missing = [c for c in cols if c not in d.columns]
    if missing:
        return False, "The dummies aren't in df_WT yet. Add them with df_WT = df_WT.join(df_dummies)."
    return True, "Correct! Three dummy columns. Acute Services, the first category, is the row where all three are 0."
`,
  },
];
