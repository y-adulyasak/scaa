// Session 2 exercises: Before class, During class, After class.
// See s1.js for what each field means. In each part, the first exercises use
// plain code; the last ones turn that same code into functions.
// aliases: old exercise ids that should open this exercise (old links keep working).
// No reference solution is stored here.

const START = "### start your code here ###\n\n\n### end your code here ###\n";

// Shared Python helpers for the checks.
const NUM = `
def _num(ns, name):
    if name not in ns:
        return None, f"I can't find a variable named {name}. Names must match exactly, including capital letters."
    v = ns[name]
    if isinstance(v, bool) or not isinstance(v, (int, float)):
        return None, f"{name} should be a number, but it is {type(v).__name__}."
    return v, None

def _close(v, exp, tol=1e-6):
    return abs(v - exp) <= tol * max(1, abs(exp))

def _func(ns, name):
    f = ns.get(name)
    if f is None:
        return None, f"I can't find a function named {name}. Did you change the def line?"
    if not callable(f):
        return None, f"{name} exists but it is not a function. Keep the def line as it is."
    return f, None

def _call(f, name, *args):
    try:
        return f(*args), None
    except Exception as e:
        shown = ", ".join(repr(a) for a in args)
        return None, f"Calling {name}({shown}) stopped with {type(e).__name__}: {e}"
`;

// Functions the later After-class exercises can use (run silently before the student's code).
const CHOC_TC = `
def total_cost(demand, acq_cost, order_cost, holding_cost_percent, order_qty):
    return acq_cost * demand + order_cost * (demand / order_qty) + holding_cost_percent * acq_cost * (order_qty / 2)
`;
const CHOC_OQ = `
def optimal_quantity(demand, ini_acq_cost, ini_order_cost, holding_cost_percent, discount, quantity_min, quantity_max):
    min_cost = float('inf')
    best_q = quantity_min
    for q in range(quantity_min, quantity_max + 1):
        c = total_cost(demand, (1 - discount) * ini_acq_cost, (1 - discount) * ini_order_cost, holding_cost_percent, q)
        if c < min_cost:
            min_cost = c
            best_q = q
    return best_q, min_cost
`;

const CHOC_STORY = `<p class="story">Maka Inc. runs a chocolate shop in Montreal and orders its chocolate from a supplier in Denmark. Without a discount, one unit costs <b>$5.00</b> and each order costs <b>$50</b>. The annual demand is <b>1,000</b> units, and the unit holding cost per year is <b>20%</b> of the purchase price. The supplier gives a discount on both the unit price and the order cost, depending on the order size:</p>
<table>
<thead><tr><th>Order quantity</th><th>Discount</th></tr></thead>
<tbody><tr><td>1 – 100</td><td>0 %</td></tr><tr><td>101 – 300</td><td>5 %</td></tr><tr><td>301 or more</td><td>10 %</td></tr></tbody></table>
<p class="f">TC = P·D + O·(D / Q) + h·P·(Q / 2)</p>
<p class="story">P is the unit price, D the annual demand, O the order cost, Q the order size and h the holding cost as a share of the price (0.2).</p>`;

const BASS = `<p class="story">In the Bass diffusion model, the probability that a customer adopts the product <b>in</b> year t is</p>
<p class="f">f(t) = p·(p + q)<sup>2</sup>·e<sup>(p+q)t</sup> / ( p·e<sup>(p+q)t</sup> + q )<sup>2</sup></p>
<p class="story">where p is the coefficient of innovation and q the coefficient of imitation. When f(t) goes up, the product is growing; when it goes down, it is declining. In Python, e<sup>x</sup> is <code>math.exp(x)</code>, after <code>import math</code>.</p>
<ul><li>Product A: p = 0.10, q = 0.40</li><li>Product B: p = 0.40, q = 0.10</li></ul>`;

export const EXERCISES = [
  // ------------------------------------------------------------------ Before
  {
    id: "s2-before-if",
    session: "Session 2",
    part: "Before class",
    title: "1. Decisions with if and else",
    learn: `
<p>A <b>condition</b> is a question with the answer <code>True</code> or <code>False</code>. You build one with a comparison:</p>
<table>
<thead><tr><th>Comparison</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td><code>a &gt; b</code> / <code>a &lt; b</code></td><td>greater than / less than</td></tr>
<tr><td><code>a &gt;= b</code> / <code>a &lt;= b</code></td><td>greater or equal / less or equal</td></tr>
<tr><td><code>a == b</code> / <code>a != b</code></td><td>equal (two = signs) / not equal</td></tr>
</tbody></table>
<p><code>if</code> runs some lines only when the condition is True; <code>else</code> runs the other lines. It works like IF in Excel:</p>
<pre>stock = 80
if stock &lt; 100:
    print('Order more')
else:
    print('Enough stock')</pre>
<p>The line with <code>if</code> ends with a colon <code>:</code>, and the lines that belong to it are <b>indented</b> by 4 spaces (press Tab).</p>`,
    statement: `
<p>A supplier sells a product at <b>$31</b> per unit and gives a <b>5% discount</b> on orders <b>above 500</b> units. Replace the two <code>___</code> so that <code>unit_price</code> is the discounted price when <code>qty</code> is above 500, and $31 otherwise.</p>
<p>When it works for 520 units, change <code>qty</code> to 500 and run it again: 500 is not above 500.</p>`,
    starter: "qty = 520          # order size (units)\nprice = 31         # normal price per unit ($)\n\nif ___:\n    unit_price = price * 0.95\nelse:\n    unit_price = ___\n\nprint('For', qty, 'units, the unit price is $', unit_price)\n",
    check: NUM + `
def check(ns, code):
    q, err = _num(ns, "qty")
    if err:
        return False, err
    v, err = _num(ns, "unit_price")
    if err:
        return False, err
    exp = 31 * 0.95 if q > 500 else 31
    if not _close(v, exp):
        return False, f"With qty = {q}, unit_price is {v}. Is {q} above 500? Then which price applies?"
    if ">=" in code.split("else")[0]:
        return False, "This works for this qty, but >= also gives the discount at exactly 500 units. The discount is for orders above 500."
    return True, f"Correct! For {q} units the price is {v:.2f} dollars. Try qty = 500 to see the else branch run."
`,
  },
  {
    id: "s2-before-for",
    session: "Session 2",
    part: "Before class",
    title: "2. Repeating with a for loop",
    learn: `
<p>A <b>list</b> holds several values in order, inside square brackets: <code>[560, 1152, 32]</code>.</p>
<p>A <code>for</code> loop runs the same lines once for each value in a list. Here <code>d</code> takes the value 560, then 1152, then 32:</p>
<pre>for d in [560, 1152, 32]:
    print('Demand:', d)</pre>
<p>To add up the values, start a <b>running total</b> at 0 before the loop, and add each value inside the loop. <code>total = total + d</code> can also be written <code>total += d</code>.</p>
<p><code>range(1, 6)</code> gives the numbers 1, 2, 3, 4, 5 (it stops <i>before</i> 6).</p>`,
    statement: `
<p>The list <code>weekly_demand</code> holds the demand of the last 6 weeks. Complete the loop so that <code>total_demand</code> holds the sum of all 6 weeks.</p>`,
    starter: "weekly_demand = [420, 380, 510, 460, 395, 435]\n\ntotal_demand = 0\nfor d in weekly_demand:\n    total_demand = ___\n\nprint('Total demand over 6 weeks:', total_demand)\n",
    check: NUM + `
def check(ns, code):
    if "for " not in code:
        return False, "Use the for loop from the starter code."
    v, err = _num(ns, "total_demand")
    if err:
        return False, err
    if _close(v, 2600):
        return True, "Correct! Total demand is 2600 units. The loop added one week at a time."
    if _close(v, 435) or _close(v, 870):
        return False, f"total_demand is {v}: only the last week was kept. Add d to the total you already have."
    return False, f"total_demand is {v}, which is not the sum of the 6 weeks."
`,
  },
  {
    id: "s2-before-while",
    session: "Session 2",
    part: "Before class",
    title: "3. Repeating with a while loop",
    learn: `
<p>A <code>while</code> loop repeats its lines <b>as long as</b> a condition is True. Use it when you don't know in advance how many times to repeat:</p>
<pre>week = 0
while week &lt; 3:
    week = week + 1
    print('Week', week)</pre>
<p>Something inside the loop must change, so that the condition becomes False at some point. Otherwise the loop never ends.</p>`,
    statement: `
<p>A warehouse has <b>1,000</b> units in stock and sells <b>180</b> units per week. A new order must be placed when the stock drops <b>below 200</b> units. Replace the <code>___</code> with the condition so that the loop keeps going while the stock is still <b>200 or more</b>. At the end, <code>weeks</code> is the number of weeks until the stock is below 200.</p>`,
    starter: "stock = 1000       # units in stock today\nweekly_sales = 180\nweeks = 0\n\nwhile ___:\n    stock = stock - weekly_sales\n    weeks = weeks + 1\n\nprint('After', weeks, 'weeks the stock is', stock, 'units: time to order.')\n",
    check: NUM + `
def check(ns, code):
    if "while" not in code:
        return False, "Use the while loop from the starter code."
    w, err = _num(ns, "weeks")
    if err:
        return False, err
    s, err = _num(ns, "stock")
    if err:
        return False, err
    if w == 5 and s == 100:
        return True, "Correct! After 5 weeks the stock is 100 units, below 200."
    if w == 0:
        return False, "The loop never ran: the condition is False at the start. It should be True while the stock is 200 or more."
    if w == 4:
        return False, "The loop stopped one week early, at 280 units. Check the condition: keep going while stock is 200 or more."
    return False, f"weeks is {w} and stock is {s}. The loop should keep going while stock is 200 or more."
`,
  },
  {
    id: "s2-before-function",
    session: "Session 2",
    part: "Before class",
    title: "4. Your first function: EOQ",
    learn: `
<p>In Session 1 you computed the EOQ for one set of values. A <b>function</b> lets you write that code once and use it again with other values.</p>
<pre>def square(x):
    y = x ** 2
    return y

print(square(10))   # 100
print(square(3))    # 9</pre>
<ul>
<li><code>def</code>, the function's name, its <b>inputs</b> in brackets, and a colon;</li>
<li>the code, indented;</li>
<li><code>return</code> sends the result back.</li>
</ul>
<p>Defining the function does not run it. The code runs when you <b>call</b> it, as in <code>square(10)</code>.</p>`,
    statement: `
<p>Turn the EOQ formula into a function. Complete <code>EOQ(demand, order_cost, holding_cost)</code> so that it returns</p>
<p class="f">√( 2 · demand · order_cost / holding_cost )</p>
<p>The code below then calls it for a demand of 600 units, an order cost of $15 and a holding cost of $1.20.</p>`,
    starter: "def EOQ(demand, order_cost, holding_cost):\n    eoq = ___\n    return eoq\n\neoq_value = EOQ(600, 15, 1.2)\nprint('EOQ =', eoq_value)\n",
    check: NUM + `
def check(ns, code):
    f, err = _func(ns, "EOQ")
    if err:
        return False, err
    for args in [(600, 15, 1.2), (20000, 30, 5), (485, 280, 1.55)]:
        r, err = _call(f, "EOQ", *args)
        if err:
            return False, err
        if r is None:
            return False, "EOQ(...) gave None: the function doesn't return its result."
        exp = (2 * args[0] * args[1] / args[2]) ** 0.5
        if not _close(r, exp):
            if _close(r, 2 * args[0] * args[1] / args[2]):
                return False, "EOQ(...) is missing the square root."
            if _close(r, (2 * 600 * 15 / 1.2) ** 0.5):
                return False, "The function always gives the result for 600, 15 and 1.2. Use the inputs demand, order_cost and holding_cost instead of numbers."
            return False, f"EOQ{args} returned {r}, which is not the expected EOQ."
    return True, "Correct! EOQ(600, 15, 1.2) = 122.47, and the same function works for any values."
`,
  },
  {
    id: "s2-before-math",
    session: "Session 2",
    part: "Before class",
    title: "5. Using math: round the EOQ up",
    learn: `
<p>A <b>module</b> is a set of ready-made functions. The <code>math</code> module has, for example:</p>
<ul>
<li><code>math.sqrt(x)</code>: the square root of x;</li>
<li><code>math.ceil(x)</code>: x rounded <b>up</b> to a whole number (4.1 gives 5);</li>
<li><code>math.floor(x)</code>: x rounded <b>down</b> (4.9 gives 4).</li>
</ul>
<p>Write <code>import math</code> once, at the top, before you use them. A function can also call another function.</p>`,
    statement: `
<p>You can't order 122.47 units. Complete <code>ceil_EOQ</code> so that it returns the EOQ <b>rounded up</b> to a whole number. Use the <code>EOQ</code> function (already written) and <code>math.ceil</code>.</p>`,
    starter: "import math\n\ndef EOQ(demand, order_cost, holding_cost):\n    return math.sqrt(2 * demand * order_cost / holding_cost)\n\ndef ceil_EOQ(demand, order_cost, holding_cost):\n    return ___\n\nq = ceil_EOQ(600, 15, 1.2)\nprint('Order', q, 'units', type(q))\n",
    check: NUM + `
def check(ns, code):
    import math
    f, err = _func(ns, "ceil_EOQ")
    if err:
        return False, err
    for args in [(600, 15, 1.2), (20000, 30, 5), (485, 280, 1.55)]:
        r, err = _call(f, "ceil_EOQ", *args)
        if err:
            return False, err
        exp = math.ceil((2 * args[0] * args[1] / args[2]) ** 0.5)
        if r is None:
            return False, "ceil_EOQ(...) gave None. Put the calculation after return."
        if isinstance(r, float) and abs(r - round(r)) > 1e-9:
            return False, f"ceil_EOQ{args} returned {r}, which still has decimals. Round it up with math.ceil(...)."
        if r == exp - 1:
            return False, f"ceil_EOQ{args} returned {r}: that's rounded down. math.ceil rounds up."
        if r != exp:
            return False, f"ceil_EOQ{args} returned {r}, but the EOQ rounded up is a different number."
    return True, "Correct! ceil_EOQ(600, 15, 1.2) = 123 units."
`,
  },
  {
    id: "s2-before-discount-eoq",
    session: "Session 2",
    part: "Before class",
    title: "6. Functions and if together: EOQ with a discount",
    learn: `
<p>Now combine everything. When a supplier gives a discount for large orders, the EOQ alone may not be the best choice. The steps are:</p>
<ol>
<li>For each price, compute the EOQ.</li>
<li><b>If</b> that EOQ is too small to get the discount, move it up to the smallest order size that gets it.</li>
<li>Compute the total cost of each option, TC = P·D + O·(D / Q) + H·(Q / 2).</li>
<li>Choose the option with the lower total cost.</li>
</ol>
<p>The functions <code>EOQ</code> and <code>total_cost</code> are already written at the top, so each step is one short line.</p>`,
    statement: `
<p>Demand is <b>485</b> units per year, the price is <b>$31</b> per unit, holding costs <b>5%</b> of the price per year and each order costs <b>$280</b>. The supplier offers <b>5% off</b> for orders <b>above 500</b> units. Replace the two <code>___</code>:</p>
<ol>
<li>the condition that says the discounted EOQ is too small to get the discount;</li>
<li>the condition that says option 1 is cheaper than option 2.</li>
</ol>`,
    starter: "def EOQ(demand, order_cost, holding_cost):\n    return (2 * demand * order_cost / holding_cost) ** 0.5\n\ndef total_cost(demand, price, order_cost, holding_cost, qty):\n    return price * demand + order_cost * demand / qty + holding_cost * qty / 2\n\nD = 485      # annual demand\nP = 31       # price per unit ($)\nO = 280      # cost per order ($)\nh = 0.05     # holding cost: 5% of the price\n\n# Option 1: no discount (orders of up to 500 units)\nq1 = EOQ(D, O, h * P)\nif q1 > 500:\n    q1 = 500\ncost1 = total_cost(D, P, O, h * P, q1)\n\n# Option 2: 5% discount (orders above 500 units)\nq2 = EOQ(D, O, h * 0.95 * P)\nif ___:\n    q2 = 501\ncost2 = total_cost(D, 0.95 * P, O, h * 0.95 * P, q2)\n\n# Choose the cheaper option\nif ___:\n    best_q, best_cost = q1, cost1\nelse:\n    best_q, best_cost = q2, cost2\n\nprint('Option 1:', round(q1), 'units, total cost $', round(cost1, 2))\nprint('Option 2:', round(q2), 'units, total cost $', round(cost2, 2))\nprint('Best:', round(best_q), 'units, total cost $', round(best_cost, 2))\n",
    check: NUM + `
def check(ns, code):
    q2, err = _num(ns, "q2")
    if err:
        return False, err
    if not _close(q2, 501):
        return False, f"q2 is {q2:.1f}. The discounted EOQ (about 429) is too small for the discount, so the first if should move it to 501."
    b, err = _num(ns, "best_q")
    if err:
        return False, err
    c, err = _num(ns, "best_cost")
    if err:
        return False, err
    if _close(b, 501) and _close(c, 14923.169134231537):
        return True, "Correct! Ordering 501 units with the discount costs 14,923.17 dollars, less than 15,683.83 without it."
    return False, f"best_q is {b:.1f} with a cost of {c:.2f}. That's the more expensive option: check the second condition."
`,
  },
  {
    id: "s2-before-bass",
    session: "Session 2",
    part: "Before class",
    title: "7. A function in a loop: Bass model",
    learn: `
<p>The <b>Bass diffusion model</b> predicts how many customers adopt a new product over time. The share of the market <i>m</i> that has adopted by year t is</p>
<p class="f">F(t) = (1 − e<sup>−(p+q)t</sup>) / (1 + (q/p)·e<sup>−(p+q)t</sup>)</p>
<p>where p is the coefficient of innovation and q the coefficient of imitation. The number of adopters by year t is m · F(t).</p>
<p>The function <code>bass_F(p, q, t)</code> is already written. Inside a loop, you can call it once per year.</p>`,
    statement: `
<p>For a product with market size <b>m = 1,000</b>, <b>p = 0.10</b> and <b>q = 0.40</b>, print the number of adopters by each year from 1 to 5. Replace the <code>___</code> in the loop with a call of <code>bass_F</code> for year <code>t</code>.</p>`,
    starter: "import math\n\ndef bass_F(p, q, t):\n    return (1 - math.exp(-(p + q) * t)) / (1 + (q / p) * math.exp(-(p + q) * t))\n\nm = 1000    # market size\np = 0.10    # coefficient of innovation\nq = 0.40    # coefficient of imitation\n\nfor t in range(1, 6):\n    Ft = ___\n    print('Year', t, ': adopters so far =', round(m * Ft, 1))\n",
    check: `
def check(ns, code):
    import re
    exp = [114.8, 255.8, 410.5, 561.0, 691.0]
    rows = [l for l in OUTPUT.splitlines() if l.strip().startswith("Year")]
    if len(rows) != 5:
        return False, f"I expected 5 lines starting with Year (years 1 to 5), but found {len(rows)}."
    for t, (row, e) in enumerate(zip(rows, exp), 1):
        nums = re.findall(r"-?\\d+(?:\\.\\d+)?", row)
        if not nums or abs(float(nums[-1]) - e) > 0.11:
            return False, f"Year {t} shows {nums[-1] if nums else 'no number'}, but about {e} adopters were expected. Is bass_F called with p, q and t, in that order?"
    return True, "Correct! Adopters grow from about 115 in year 1 to 691 by year 5."
`,
  },
  // ------------------------------------------------------------------ During
  {
    id: "s2-d-rop",
    session: "Session 2",
    part: "During class",
    title: "Ex 1.1 Reorder point",
    statement: `
<p>The EOQ tells you <i>how much</i> to order. The <b>reorder point</b> (ROP) tells you <i>when</i>: place a new order as soon as the stock on hand falls to the ROP. It takes the lead time into account, the time between placing an order and receiving it. With constant demand and a fixed lead time:</p>
<p class="f">ROP = d × L</p>
<p>where d is the daily demand and L the lead time in days.</p>
<p>Compute the ROP for <b>d = 450</b> and <b>L = 3</b> days. The two values are already in variables. Store the result in <code>rop</code>.</p>`,
    starter: "# input values\nd = 450     # daily demand\nL = 3       # lead time (in days)\n\n" + START + "print('The ROP is:', rop)\n",
    check: NUM + `
def check(ns, code):
    v, err = _num(ns, "rop")
    if err:
        return False, err
    if _close(v, 1350):
        if "1350" in code:
            return False, "rop is 1350, but it was typed in. Compute it from d and L, so it still works when they change."
        return True, "Correct! Order again when the stock falls to 1,350 units."
    return False, f"rop is {v}, which is not d × L."
`,
  },
  {
    id: "s2-d-rop-ss",
    session: "Session 2",
    part: "During class",
    title: "Ex 1.2 ROP with safety stock",
    statement: `
<p>When demand varies, the stock can run out during the lead time. A <b>safety stock</b> (SS) protects against this:</p>
<p class="f">ROP (with SS) = d̄ · L + SS &nbsp;&nbsp;&nbsp; SS = Z · σ · √L</p>
<p>where d̄ is the average daily demand, σ the standard deviation of the daily demand and Z the coefficient of the service level.</p>
<p>For <b>d̄ = 450</b>, <b>σ = 10</b>, <b>L = 3</b> and <b>Z = 1.64</b> (95% service level):</p>
<ol>
<li>compute the safety stock <b>rounded up</b> to a whole number, in <code>safety_stock</code>;</li>
<li>compute the ROP with safety stock, in <code>rop_ss</code>.</li>
</ol>
<p class="tip">Hint: use <code>math.sqrt</code> and <code>math.ceil</code> from the <code>math</code> module.</p>`,
    starter: "import math     # importing math module\n\n# input values\nd = 450       # average daily demand\nL = 3         # lead time (in days)\nsigma = 10    # standard deviation of the daily demand\nZ = 1.64      # coefficient for a service level of 95%\n\n" + START + "print('The safety stock is:', safety_stock)\nprint('The ROP with safety stock is:', rop_ss)\n",
    check: NUM + `
def check(ns, code):
    ss, err = _num(ns, "safety_stock")
    if err:
        return False, err
    if _close(ss, 1.64 * 10 * 3 ** 0.5):
        return False, f"safety_stock is {ss}: round it up to a whole number with math.ceil(...)."
    if _close(ss, 28):
        return False, "safety_stock is 28: that's rounded down. Safety stock is rounded up."
    if _close(ss, 1.64 * 10 * 3) or _close(ss, 50):
        return False, f"safety_stock is {ss}. The formula uses the square root of L, not L itself."
    if not _close(ss, 29):
        return False, f"safety_stock is {ss}, which is not the expected safety stock."
    r, err = _num(ns, "rop_ss")
    if err:
        return False, err
    if _close(r, 1379):
        return True, "Correct! Safety stock = 29 units, so reorder at 1,379 units."
    return False, f"rop_ss is {r}. It should be d × L plus the safety stock."
`,
  },
  {
    id: "s2-d-discount",
    session: "Session 2",
    part: "During class",
    title: "Ex 2.1 Discount policy",
    statement: `
<p>Using <code>if</code>, <code>elif</code> and <code>else</code>, find the discount (in percent) for an order of <code>qty</code> units and store it in <code>discount</code>, following the table:</p>
<table>
<thead><tr><th>Order quantity</th><th>Discount</th></tr></thead>
<tbody>
<tr><td>1 – 499</td><td>0 %</td></tr>
<tr><td>500 – 999</td><td>4 %</td></tr>
<tr><td>1000 – 1499</td><td>6 %</td></tr>
<tr><td>1500 – 1999</td><td>9 %</td></tr>
<tr><td>2000 or more</td><td>12 %</td></tr>
</tbody></table>
<p>Once it works for 1365, change <code>qty</code> to check other rows, such as 499, 500 and 2000. <b>Check my answer</b> also tries all the boundaries for you.</p>`,
    starter: "# input value\nqty = 1365     # quantity ordered by the client\n\n" + START + "print('The discount of an order of', qty, 'units is:', discount, '%')\n",
    check: `
def check(ns, code):
    import re
    if "discount" not in ns:
        return False, "I can't find a variable named discount."
    if not re.search(r"^\\s*if\\b", code, re.M):
        return False, "Use if / elif / else to choose the discount."
    body = re.sub(r"^qty\\s*=.*$", "", code, count=1, flags=re.M)
    cases = [(1, 0), (499, 0), (500, 4), (999, 4), (1000, 6), (1365, 6), (1499, 6), (1500, 9), (1999, 9), (2000, 12), (5000, 12)]
    for q, exp in cases:
        env = {"qty": q, "print": lambda *a, **k: None}
        try:
            exec(body, env)
        except Exception as e:
            return False, f"With qty = {q} your code stopped with {type(e).__name__}: {e}"
        r = env.get("discount")
        if r is None:
            return False, f"With qty = {q}, no discount was set. Make sure every case sets discount."
        if q == 500 and abs(r - 0.04) < 1e-9:
            return False, "With qty = 500 the discount is 0.04. The exercise asks for percent: 4 for 4%."
        if abs(r - exp) > 1e-9:
            return False, f"With qty = {q} the discount is {r}, but the table gives {exp}%. Check the boundaries (>= or >)."
    return True, "Correct! Every row of the table works, including the boundaries."
`,
  },
  {
    id: "s2-average-demand",
    session: "Session 2",
    part: "During class",
    title: "Ex 3.1 Average demand",
    statement: `
<p>Using a <code>for</code> or <code>while</code> loop, compute the <b>arithmetic mean</b> and the <b>geometric mean</b> of the monthly demand in the list <code>demands</code>. Store them in <code>a_mean</code> and <code>g_mean</code>.</p>
<p class="f">A = (x<sub>1</sub> + x<sub>2</sub> + … + x<sub>n</sub>) / n &nbsp;&nbsp;&nbsp; G = (x<sub>1</sub> · x<sub>2</sub> · … · x<sub>n</sub>)<sup>1/n</sup></p>
<p class="tip">Hint: <code>len(demands)</code> gives the number of elements in the list.</p>`,
    starter: "demands = [12530, 2100, 1956, 1523, 1896, 956, 998, 1632, 1563, 2531, 2100]\nn_demands = len(demands)\n\n" + START + "print('Arithmetic mean demand is: ', a_mean)\nprint('Geometric mean demand is: ', g_mean)\n",
    check: `
def check(ns, code):
    if "for " not in code and "while " not in code:
        return False, "The exercise asks you to use a for or while loop."
    for name, exp, what in [("a_mean", 2707.7272727272725, "arithmetic mean"),
                            ("g_mean", 1988.5311810717162, "geometric mean")]:
        if name not in ns:
            return False, f"I can't find a variable named {name}."
        v = ns[name]
        if not isinstance(v, (int, float)):
            return False, f"{name} should be a number, but it is {type(v).__name__}."
        if abs(v - exp) > 1e-6 * exp:
            return False, f"{name} is {v}, which is not the expected {what}."
    return True, "Correct! Arithmetic mean = 2707.7 and geometric mean = 1988.5. Notice how the one large month pulls the arithmetic mean up."
`,
  },
  {
    id: "s2-d-truck",
    session: "Session 2",
    part: "During class",
    title: "Ex 3.2 Depreciation of a truck",
    statement: `
<p>A delivery truck costs <b>$180,000</b>. It loses <b>20%</b> of its value every year: at the end of each year it is worth 20% less than at the end of the year before.</p>
<p>Using a <code>for</code> or <code>while</code> loop, compute its value at the end of year <b>3</b> and store it in <code>current_val</code>.</p>
<p class="tip">Hint: start with <code>current_val</code> equal to the purchase cost and update it once per year. You can verify your result with the direct formula cost × (1 − rate)<sup>n</sup>.</p>`,
    starter: "# input values\ntruck_cost = 180000   # value paid for the new truck\ndepr_rate = 0.2       # depreciation rate per year\nn_year = 3            # number of years after the purchase\n\n" + START + "print('The value of the truck at the end of year', n_year, 'is $', round(current_val, 2))\n",
    check: NUM + `
def check(ns, code):
    if "for " not in code and "while " not in code:
        return False, "The exercise asks you to use a for or while loop."
    v, err = _num(ns, "current_val")
    if err:
        return False, err
    if _close(v, 92160):
        return True, "Correct! After 3 years the truck is worth 92,160 dollars."
    if _close(v, 180000 * 0.8 ** 2) or _close(v, 180000 * 0.8 ** 4):
        return False, f"current_val is {v:.0f}: the loop ran the wrong number of times. It should run once per year, 3 times."
    if _close(v, 180000 * (1 - 0.2 * 3)):
        return False, f"current_val is {v:.0f}. That takes 20% of the original price each year, but each year loses 20% of the value at the end of the year before."
    if _close(v, 180000 * 0.2 ** 3):
        return False, f"current_val is {v:.0f}. Multiplying by 0.2 keeps only 20%: the truck keeps 80% each year."
    return False, f"current_val is {v}, which is not the expected value."
`,
  },
  {
    id: "s2-d-rop-function",
    session: "Session 2",
    part: "During class",
    title: "Ex 4.1 From your code to a function: ROP",
    aliases: ["s2-rop"],
    learn: `
<p>So far your code works for <b>one</b> set of values. A <b>function</b> lets you run the same code with other values. Compare Exercise 1.1 without and with a function:</p>
<pre>d = 450
L = 3
rop = d * L
print(rop)</pre>
<pre>def compute_rop(d, L):
    rop = d * L
    return rop

print(compute_rop(450, 3))
print(compute_rop(200, 5))</pre>
<ul>
<li><b>Inputs:</b> <code>d</code> and <code>L</code> move into the brackets. They get their values when the function is <i>called</i>, so <code>d = 450</code> is no longer written inside.</li>
<li><b>Calculation:</b> the same line, just indented.</li>
<li><b>Output:</b> <code>return</code> sends the result back to where the function was called.</li>
</ul>`,
    statement: `
<p><b>(a)</b> Put your calculation from <b>Exercise 1.2</b> into the function <code>compute_rop_ss</code>. Leave out the lines that set the inputs (like <code>d = 450</code>): the function receives them. Keep your lines indented by 4 spaces.</p>
<p><b>(b)</b> A second supplier offers a lead time of <b>7 days</b> instead of 3, for the same product (d̄ = 450, σ = 10, Z = 1.64). Call your function once for each supplier and store the results in <code>rop_supplier_1</code> (3 days) and <code>rop_supplier_2</code> (7 days).</p>`,
    starter: "import math\n\ndef compute_rop_ss(d, L, sigma, Z):\n    # Inputs:  d (average daily demand), L (lead time in days),\n    #          sigma (standard deviation of the daily demand), Z (service level coefficient)\n    # Output:  the ROP with safety stock\n\n    ### start your code here ###\n\n\n    ### end your code here ###\n\n    return rop_ss\n\n# (a) the values of Exercise 1.2: you should get the same result, 1379\nprint('The ROP with safety stock is:', compute_rop_ss(450, 3, 10, 1.64))\n\n# (b) compare the two suppliers\n" + START + "print('ROP with supplier 1:', rop_supplier_1)\nprint('ROP with supplier 2:', rop_supplier_2)\nprint('Difference:', rop_supplier_2 - rop_supplier_1, 'units')\n",
    check: NUM + `
def check(ns, code):
    import math
    f, err = _func(ns, "compute_rop_ss")
    if err:
        return False, err
    for args in [(450, 3, 10, 1.64), (450, 7, 10, 1.64), (200, 5, 30, 2.33)]:
        r, err = _call(f, "compute_rop_ss", *args)
        if err:
            if "'rop_ss'" in err:
                return False, "The function has no rop_ss to return. Compute rop_ss inside the function, between the start and end lines."
            return False, err
        d, L, s, Z = args
        exp = d * L + math.ceil(Z * s * math.sqrt(L))
        if not _close(r, exp):
            return False, f"compute_rop_ss{args} returned {r}, but {exp} was expected. Does the function use its inputs, not fixed numbers like 450 or 3?"
    a, err = _num(ns, "rop_supplier_1")
    if err:
        return False, err
    b, err = _num(ns, "rop_supplier_2")
    if err:
        return False, err
    if not _close(a, 1379):
        return False, f"rop_supplier_1 is {a}. Call the function with a lead time of 3 days."
    if not _close(b, 3194):
        return False, f"rop_supplier_2 is {b}. Call the function with a lead time of 7 days."
    if code.split("# (b)")[-1].count("compute_rop_ss(") < 2:
        return False, "Get rop_supplier_1 and rop_supplier_2 by calling compute_rop_ss, not by typing the numbers."
    return True, "Correct! Same code, two calls: 1,379 units with 3 days and 3,194 units with 7 days."
`,
  },
  {
    id: "s2-d-discount-function",
    session: "Session 2",
    part: "During class",
    title: "Ex 4.2 From your code to a function: discount",
    aliases: ["s2-discount"],
    statement: `
<p><b>(a)</b> Put your code from <b>Exercise 2.1</b> into the function <code>compute_discount</code>. Leave out the line <code>qty = 1365</code> and indent your code.</p>
<p><b>(b)</b> The sales team needs the <b>total amount to pay</b>, not only the discount. Complete <code>compute_order_total</code>, which has two inputs, the quantity and the unit price:</p>
<p class="f">total = quantity × unit price × (1 − discount / 100)</p>
<p class="tip">Hint: a function can call another function. Call <code>compute_discount</code> instead of copying the <code>if</code> statements again.</p>`,
    starter: "def compute_discount(qty):\n    # Input:   qty (quantity ordered by a client)\n    # Output:  the discount to apply (in %)\n\n    ### start your code here ###\n\n\n    ### end your code here ###\n\n    return discount\n\n# the same function for several orders: you should get 0, 4, 6, 9 and 12 %\nfor order_qty in [300, 500, 1365, 1999, 2500]:\n    print('Order of', order_qty, 'units: discount of', compute_discount(order_qty), '%')\n\ndef compute_order_total(qty, unit_price):\n    # Inputs:  qty (quantity ordered), unit_price (price per unit in $)\n    # Output:  the total amount to pay after the discount (in $)\n\n    ### start your code here ###\n\n\n    ### end your code here ###\n\n    return total\n\nprint('Total for 300 units at $20: $', compute_order_total(300, 20))     # should be 6000\nprint('Total for 1365 units at $20: $', compute_order_total(1365, 20))   # should be 25662\n",
    check: `
def check(ns, code):
    f = ns.get("compute_discount")
    if not callable(f):
        return False, "I can't find the function compute_discount. Keep its def line."
    cases = [(1, 0), (499, 0), (500, 4), (999, 4), (1000, 6), (1365, 6), (1499, 6), (1500, 9), (1999, 9), (2000, 12), (5000, 12)]
    for q, exp in cases:
        try:
            r = f(q)
        except Exception as e:
            return False, f"compute_discount({q}) stopped with {type(e).__name__}: {e}"
        if r is None or abs(r - exp) > 1e-9:
            return False, f"compute_discount({q}) returned {r}, but the table gives {exp}%. Does the function use qty, not a fixed 1365?"
    g = ns.get("compute_order_total")
    if not callable(g):
        return False, "I can't find the function compute_order_total. Keep its def line."
    for q, p in [(300, 20), (1365, 20), (2500, 7.5)]:
        try:
            r = g(q, p)
        except Exception as e:
            return False, f"compute_order_total({q}, {p}) stopped with {type(e).__name__}: {e}"
        exp = q * p * (1 - f(q) / 100)
        if r is None or abs(r - exp) > 1e-6 * exp:
            return False, f"compute_order_total({q}, {p}) returned {r}, but {exp:g} was expected."
    return True, "Correct! compute_order_total reuses compute_discount: 1365 units at 20 dollars cost 25,662 dollars."
`,
  },
  // ------------------------------------------------------------------ After
  {
    id: "s2-a-cost",
    session: "Session 2",
    part: "After class",
    title: "Ex 1. Total cost of one order size",
    statement: CHOC_STORY + `
<p>Compute the total annual cost <code>total_cost_100</code> when Maka orders <b>100 units</b> at a time (no discount at this size).</p>`,
    starter: "D = 1000     # annual demand\nP = 5        # unit price without discount ($)\nO = 50       # cost per order without discount ($)\nh = 0.2      # holding cost: 20% of the price\n\n" + START + "print('Total cost with orders of 100 units: $', total_cost_100)\n",
    check: NUM + `
def check(ns, code):
    v, err = _num(ns, "total_cost_100")
    if err:
        return False, err
    if _close(v, 5550):
        return True, "Correct! 5,000 dollars to buy, 500 for 10 orders and 50 to hold: 5,550 dollars."
    if _close(v, 5000 + 500 + 0.2 * 5 * 100):
        return False, f"total_cost_100 is {v}. The holding cost uses the average stock, Q / 2."
    if _close(v, 5000 + 500 + 0.2 * 100 / 2):
        return False, f"total_cost_100 is {v}. The holding cost per unit is h × P, 20% of the price."
    return False, f"total_cost_100 is {v}, which is not the expected total cost."
`,
  },
  {
    id: "s2-a-search",
    session: "Session 2",
    part: "After class",
    title: "Ex 2. Search for the best order size",
    statement: CHOC_STORY + `
<p>For orders of <b>1 to 100 units</b> (no discount), use a <code>for</code> loop to try every order size, compute its total cost, and keep the cheapest. Store the best order size in <code>best_q</code> and its cost in <code>min_cost</code>.</p>
<p class="tip">Hint: start with <code>min_cost = float('inf')</code>, a number bigger than any cost. <code>range(1, 101)</code> gives 1 to 100. Inside the loop, <code>if</code> the cost is lower than <code>min_cost</code>, keep it and its order size.</p>`,
    starter: "D = 1000\nP = 5\nO = 50\nh = 0.2\n\n" + START + "print('Best order size from 1 to 100:', best_q, 'units, total cost $', min_cost)\n",
    check: NUM + `
def check(ns, code):
    if "for " not in code:
        return False, "Use a for loop to try every order size."
    q, err = _num(ns, "best_q")
    if err:
        return False, err
    c, err = _num(ns, "min_cost")
    if err:
        return False, err
    if q == 99:
        return False, "best_q is 99: the loop stops one too early. range(a, b) stops before b."
    if q == 100 and _close(c, 5550):
        return True, "Correct! In this range the cheapest is the largest order, 100 units, at 5,550 dollars. The EOQ (316) is outside the range."
    return False, f"best_q is {q} with a cost of {c}. Check the total cost formula and how you keep the lowest cost."
`,
  },
  {
    id: "s2-a-tiers",
    session: "Session 2",
    part: "After class",
    title: "Ex 3. Add the discount with if",
    statement: CHOC_STORY + `
<p>Now try every order size from <b>1 to 1,000</b>. Inside the loop, use <code>if</code> / <code>elif</code> / <code>else</code> to find the discount for that order size, apply it to the price and the order cost, compute the total cost, and keep the cheapest. Store the best order size in <code>optimal_q</code> and its cost in <code>optimal_cost</code>.</p>`,
    starter: "D = 1000\nP = 5\nO = 50\nh = 0.2\n\n" + START + "print('The optimal order size with discounts is:', optimal_q, 'units, total cost $', optimal_cost)\n",
    check: NUM + `
def check(ns, code):
    if "for " not in code or "if" not in code:
        return False, "Use a for loop over the order sizes, with if / elif / else for the discount."
    q, err = _num(ns, "optimal_q")
    if err:
        return False, err
    c, err = _num(ns, "optimal_cost")
    if err:
        return False, err
    if q == 316 and _close(c, 4784.605063291139):
        return True, "Correct! With the 10% discount the best order is 316 units, for 4,784.61 dollars a year."
    if q == 316:
        return False, f"optimal_q is right, but optimal_cost is {c}. Is the discount applied to both the price and the order cost?"
    if q == 300 or q == 301:
        return False, f"optimal_q is {q}. Check the boundaries: 101 to 300 gets 5%, 301 and above gets 10%."
    return False, f"optimal_q is {q} with a cost of {c}. Check the discount for each order size, and that it applies to both the price and the order cost."
`,
  },
  {
    id: "s2-a-bass",
    session: "Session 2",
    part: "After class",
    title: "Ex 4. Bass model: growing or declining?",
    statement: BASS + `
<p>For <b>product A</b> only, use a <code>for</code> loop over the years 1 to 5. Each year, compute f(t) and the change from the year before, f(t) − f(t − 1), and print one line like:</p>
<pre>Year 1 : f(t) = 0.12918 , change = 0.02918</pre>
<p>Write the formula directly in the loop (no function yet).</p>`,
    starter: "import math\n\np = 0.10    # product A: coefficient of innovation\nq = 0.40    # product A: coefficient of imitation\n\n" + START,
    check: `
def check(ns, code):
    import re, math
    if "for " not in code and "while " not in code:
        return False, "Use a for loop over the years 1 to 5."
    f = lambda t: (math.exp(0.5 * t) * 0.1 * 0.25) / (0.1 * math.exp(0.5 * t) + 0.4) ** 2
    rows = [l for l in OUTPUT.splitlines() if l.strip().startswith("Year")]
    if len(rows) != 5:
        return False, f"I expected 5 lines starting with Year, but found {len(rows)}."
    for t, row in enumerate(rows, 1):
        nums = [float(x) for x in re.findall(r"-?\\d+\\.?\\d*(?:e-?\\d+)?", row)]
        ft, ch = f(t), f(t) - f(t - 1)
        if not any(abs(x - ft) < 1e-4 for x in nums):
            return False, f"In the line for year {t}, I can't find f(t) = {ft:.5f}. Check the formula, especially the brackets and the square."
        if not any(abs(x - ch) < 1e-4 for x in nums):
            return False, f"In the line for year {t}, I can't find the change {ch:.5f}. It is f(t) minus f(t - 1)."
    return True, "Correct! f(t) rises until year 3 and then falls: product A grows first, then declines."
`,
  },
  {
    id: "s2-a-tc-function",
    session: "Session 2",
    part: "After class",
    title: "Ex 5.1 Function: total cost",
    statement: CHOC_STORY + `
<p>Turn your formula from <b>Exercise 1</b> into a function. Complete <code>total_cost</code> so that it returns the total annual cost for any demand, unit price, order cost, holding cost percentage and order size.</p>`,
    starter: "def total_cost(demand, acq_cost, order_cost, holding_cost_percent, order_qty):\n    # Inputs:  demand (per year), acq_cost (unit price, discount included),\n    #          order_cost (cost per order, discount included),\n    #          holding_cost_percent (holding cost as a share of the price), order_qty\n    # Output:  the total annual cost\n\n    ### start your code here ###\n\n\n    ### end your code here ###\n\n    return tc\n\n# should give 5550, the result of Exercise 1\nprint(total_cost(1000, 5, 50, 0.2, 100))\n",
    check: NUM + `
def check(ns, code):
    f, err = _func(ns, "total_cost")
    if err:
        return False, err
    for args in [(1000, 5, 50, 0.2, 100), (1000, 4.5, 45, 0.2, 316), (485, 31, 280, 0.05, 420)]:
        r, err = _call(f, "total_cost", *args)
        if err:
            if "'tc'" in err:
                return False, "The function has no tc to return. Compute tc between the start and end lines."
            return False, err
        D, P, O, h, Q = args
        exp = P * D + O * D / Q + h * P * Q / 2
        if not _close(r, exp):
            return False, f"total_cost{args} returned {r}, but {exp:.2f} was expected. Does the function use its inputs, not the numbers 1000, 5 or 50?"
    return True, "Correct! The same formula now works for any order size and any discount."
`,
  },
  {
    id: "s2-a-oq-function",
    session: "Session 2",
    part: "After class",
    title: "Ex 5.2 Function: best order size in a range",
    statement: CHOC_STORY + `
<p>Turn your loop from <b>Exercise 2</b> into the function <code>optimal_quantity</code>. It tries every order size from <code>quantity_min</code> to <code>quantity_max</code> (both included), applies the <code>discount</code> (a share, such as 0.05) to the price and the order cost, and returns two values: the best order size and its total cost, as in <code>return best_q, min_cost</code>.</p>
<p class="tip">Ready for you: <code>total_cost</code> from Exercise 5.1 is already defined, so you can call it inside your loop.</p>`,
    starter: "def optimal_quantity(demand, ini_acq_cost, ini_order_cost, holding_cost_percent, discount, quantity_min, quantity_max):\n    # ini_acq_cost and ini_order_cost are the price and order cost BEFORE the discount\n\n    ### start your code here ###\n\n\n    ### end your code here ###\n\n    return best_q, min_cost\n\n# should give (100, 5550.0), the result of Exercise 2\nprint(optimal_quantity(1000, 5, 50, 0.2, 0, 1, 100))\n",
    setup: CHOC_TC,
    check: NUM + `
def check(ns, code):
    f, err = _func(ns, "optimal_quantity")
    if err:
        return False, err
    def tc(D, P, O, h, Q):
        return P * D + O * D / Q + h * P * Q / 2
    for args in [(1000, 5, 50, 0.2, 0, 1, 100), (1000, 5, 50, 0.2, 0.05, 101, 300), (1000, 5, 50, 0.2, 0.1, 301, 1000), (1000, 5, 50, 0.2, 0.1, 50, 400)]:
        r, err = _call(f, "optimal_quantity", *args)
        if err:
            return False, err
        if not isinstance(r, tuple) or len(r) != 2:
            return False, "optimal_quantity should return two values: return best_q, min_cost"
        D, P, O, h, d, lo, hi = args
        best = min((tc(D, (1 - d) * P, (1 - d) * O, h, q), q) for q in range(lo, hi + 1))
        if r[0] == hi - 1 and best[1] == hi:
            return False, f"optimal_quantity{args} returned {r[0]}: quantity_max is never tried. Use range(quantity_min, quantity_max + 1)."
        if r[0] != best[1] or not _close(r[1], best[0]):
            return False, f"optimal_quantity{args} returned {r}, but ({best[1]}, {best[0]:.2f}) was expected. Is the discount applied to both costs?"
    return True, "Correct! The loop from Exercise 2 now works for any range and any discount."
`,
  },
  {
    id: "s2-a-tiers-function",
    session: "Session 2",
    part: "After class",
    title: "Ex 5.3 Use the functions for all discounts",
    statement: CHOC_STORY + `
<p>Now solve <b>Exercise 3</b> again, with your functions. Call <code>optimal_quantity</code> once per row of the table (use 1,000 as the upper end of the last row), and use <code>if</code> to keep the cheapest of the three. Store the result in <code>optimal_q</code> and <code>optimal_cost</code>. You should get the same answer as in Exercise 3, with much shorter code.</p>
<p class="tip">Ready for you: <code>total_cost</code> and <code>optimal_quantity</code> from Exercises 5.1 and 5.2 are already defined.</p>`,
    starter: "D = 1000\nP = 5\nO = 50\nh = 0.2\n\n" + START + "print('The optimal order size with discounts is:', optimal_q, 'units, total cost $', optimal_cost)\n",
    setup: CHOC_TC + CHOC_OQ,
    check: NUM + `
def check(ns, code):
    if "optimal_quantity(" not in code:
        return False, "Call optimal_quantity once for each row of the discount table."
    q, err = _num(ns, "optimal_q")
    if err:
        return False, err
    c, err = _num(ns, "optimal_cost")
    if err:
        return False, err
    if q == 316 and _close(c, 4784.605063291139):
        return True, "Correct! Same answer as Exercise 3: 316 units for 4,784.61 dollars a year, now in a few lines."
    if q == 100:
        return False, "optimal_q is 100, the best without discount. Compare all three rows and keep the cheapest."
    if q == 300:
        return False, "optimal_q is 300, the best of the 5% row. The 10% row is cheaper still."
    return False, f"optimal_q is {q} with a cost of {c}. Check the ranges and discounts of each row (0, 0.05, 0.10)."
`,
  },
  {
    id: "s2-a-bass-function",
    session: "Session 2",
    part: "After class",
    title: "Ex 5.4 Function: Bass model for two products",
    statement: BASS + `
<p>Turn your formula from <b>Exercise 4</b> into the function <code>bass_ft(p, q, t)</code>, which returns f(t). Then use it in a loop for <b>product B</b>: print the same lines as in Exercise 4, years 1 to 5. Product A is already done with the same function.</p>`,
    starter: "import math\n\ndef bass_ft(p, q, t):\n    ### start your code here ###\n\n\n    ### end your code here ###\n    return ft\n\n# product A, as in Exercise 4, now with the function\nfor t in range(1, 6):\n    print('A: Year', t, ': f(t) =', round(bass_ft(0.10, 0.40, t), 5), ', change =', round(bass_ft(0.10, 0.40, t) - bass_ft(0.10, 0.40, t - 1), 5))\n\n# product B: p = 0.40, q = 0.10\n" + START,
    check: `
def check(ns, code):
    import re, math
    f = ns.get("bass_ft")
    if not callable(f):
        return False, "I can't find the function bass_ft. Keep its def line."
    ref = lambda p, q, t: (math.exp((p + q) * t) * p * (p + q) ** 2) / (p * math.exp((p + q) * t) + q) ** 2
    for p, q, t in [(0.1, 0.4, 1), (0.1, 0.4, 3), (0.4, 0.1, 2), (0.03, 0.38, 7)]:
        try:
            r = f(p, q, t)
        except Exception as e:
            if "'ft'" in str(e):
                return False, "The function has no ft to return. Compute ft between the start and end lines."
            return False, f"bass_ft({p}, {q}, {t}) stopped with {type(e).__name__}: {e}"
        if r is None or abs(r - ref(p, q, t)) > 1e-9:
            return False, f"bass_ft({p}, {q}, {t}) returned {r}, but {ref(p, q, t):.5f} was expected. Does it use p, q and t, not product A's numbers?"
    rows = [l for l in OUTPUT.splitlines() if l.strip().startswith("Year")]
    if len(rows) != 5:
        return False, f"For product B I expected 5 lines starting with Year, but found {len(rows)}."
    for t, row in enumerate(rows, 1):
        nums = [float(x) for x in re.findall(r"-?\\d+\\.?\\d*(?:e-?\\d+)?", row)]
        ft, ch = ref(0.4, 0.1, t), ref(0.4, 0.1, t) - ref(0.4, 0.1, t - 1)
        if not any(abs(x - ft) < 1e-4 for x in nums) or not any(abs(x - ch) < 1e-4 for x in nums):
            return False, f"In the product B line for year {t}, I expected f(t) = {ft:.5f} and change = {ch:.5f}. Call bass_ft with p = 0.40 and q = 0.10."
    return True, "Correct! One function, two products: f(t) of product B falls every year, so B is already declining."
`,
  },
];
