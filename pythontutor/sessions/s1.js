// Session 1 exercises: Before class, During class, After class.
// Each exercise has:
//   id        unique, stable id (saves progress; never reuse an id for a different exercise)
//   session   course session, shown in the PDF
//   part      "Before class", "During class" or "After class" (groups the menu)
//   title     short title
//   learn     optional HTML: a short explanation shown above the task (Before class)
//   statement HTML: the task (sent, without tags, to the tutor)
//   starter   code the editor starts with. ___ marks a blank for the student to fill in.
//   setup     optional Python run silently before the student's code, for values
//             that earlier exercises computed (the statement says which ones)
//   check     Python source defining check(ns, code) -> (ok, message).
//             ns holds the student's variables, code is their code,
//             and OUTPUT is what their code printed.
// No reference solution is stored here, so nothing in this file gives the answer away.

const START = "### start your code here ###\n\n\n### end your code here ###\n";

// Values from the earlier After-class exercises, for the later ones.
const RICE_D = "annual_demand = 150000 * 1.1\n";
const RICE_H = "inv_cost = 0.22 * 5.3\n";
const RICE_Q = "eoq_rice = (2 * annual_demand * 45 / inv_cost) ** 0.5\n";
const RICE_N = "n_orders = annual_demand / eoq_rice\ntotal_order_cost = 45 * n_orders\n";

const RICE_STORY = `<p class="story">A supermarket sold <b>150,000</b> packages of a 5-kg brown rice product last year. Sales should grow by <b>10%</b> this year. The selling price is <b>$14.65</b> per package and the acquisition cost (what the supermarket pays its supplier) is <b>$5.30</b>. Each order costs <b>$45</b> to place, and the unit inventory holding cost is <b>22%</b> of the acquisition cost.</p>`;

// Shared Python helper for number checks.
const NUM = `
def _num(ns, name):
    if name not in ns:
        return None, f"I can't find a variable named {name}. Names must match exactly, including capital letters."
    v = ns[name]
    if isinstance(v, bool) or not isinstance(v, (int, float)):
        return None, f"{name} should be a number, but it is {type(v).__name__}."
    return v, None

def _close(v, exp):
    return abs(v - exp) <= 1e-6 * max(1, abs(exp))
`;

export const EXERCISES = [
  // ------------------------------------------------------------------ Before
  {
    id: "s1-before-print",
    session: "Session 1",
    part: "Before class",
    title: "1. Your first line of Python",
    learn: `
<p><b>print</b> shows something on the screen. Whatever you put between the brackets is shown in the output:</p>
<pre>print('Welcome to supply chain analytics')</pre>
<p>Text must be inside quotes, <code>'like this'</code> or <code>"like this"</code>. Python calls text a <b>string</b>.</p>
<p>A line that starts with <code>#</code> is a <b>comment</b>: a note for people. Python skips it.</p>`,
    statement: `
<p>The code below already prints one message. Press <b>Run</b> to see it.</p>
<p>Then replace the <code>___</code> with a line that prints the message <b>My first Python program</b>, and press <b>Check my answer</b>.</p>`,
    starter: "# This line prints a message:\nprint('Welcome to supply chain analytics')\n\n# Your turn: print the message  My first Python program\n___\n",
    check: `
def check(ns, code):
    lines = [l.strip().lower().rstrip('.!') for l in OUTPUT.splitlines()]
    if "my first python program" in lines:
        return True, "Correct! You printed your first message."
    if "print" not in code.replace("print('Welcome to supply chain analytics')", ""):
        return False, "Use print( ) with your message inside quotes, like the example line."
    return False, "Your output doesn't have a line saying exactly: My first Python program. Check the spelling and the quotes."
`,
  },
  {
    id: "s1-before-variables",
    session: "Session 1",
    part: "Before class",
    title: "2. Variables and types",
    learn: `
<p>A <b>variable</b> is a name that stores a value. The <code>=</code> sign puts the value on the right into the name on the left:</p>
<pre>order_size = 200</pre>
<p>Every value has a <b>type</b>. The three you need today:</p>
<table>
<thead><tr><th>Type</th><th>What it is</th><th>Example</th></tr></thead>
<tbody>
<tr><td><code>int</code></td><td>a whole number</td><td><code>552</code></td></tr>
<tr><td><code>float</code></td><td>a number with decimals (use a dot, not a comma)</td><td><code>3.75</code></td></tr>
<tr><td><code>str</code></td><td>text, in quotes</td><td><code>'Supply Chain Analytics'</code></td></tr>
</tbody></table>
<p><code>type(x)</code> tells you the type of <code>x</code>. Variable names can't contain spaces, so use <code>_</code> instead, as in <code>order_size</code>.</p>`,
    statement: `
<p>Describe a product with three variables:</p>
<ul>
<li><code>product</code>: the text <b>Brown rice</b></li>
<li><code>units</code>: the whole number <b>552</b> (units in stock)</li>
<li><code>price</code>: the decimal number <b>14.65</b> (price in dollars, without the $ sign)</li>
</ul>
<p>Replace each <code>___</code>, then press <b>Run</b> to see each value and its type.</p>`,
    starter: "product = ___    # text goes inside quotes\nunits = ___      # a whole number\nprice = ___      # a number with decimals\n\nprint(product, type(product))\nprint(units, type(units))\nprint(price, type(price))\n",
    check: `
def check(ns, code):
    for name in ["product", "units", "price"]:
        if name not in ns:
            return False, f"I can't find a variable named {name}."
    p, u, c = ns["product"], ns["units"], ns["price"]
    if not isinstance(p, str):
        return False, f"product should be text (str), but it is {type(p).__name__}. Put the text inside quotes."
    if p.strip().lower() != "brown rice":
        return False, f"product is {p!r}. It should be the text Brown rice."
    if isinstance(u, str):
        return False, "units is text because it's in quotes. Numbers go without quotes."
    if not isinstance(u, int) or isinstance(u, bool):
        return False, f"units should be a whole number (int), but it is {type(u).__name__}."
    if u != 552:
        return False, f"units is {u}, but it should be 552."
    if isinstance(c, str):
        return False, "price is text because it's in quotes, or has a $ sign. Write just the number."
    if isinstance(c, tuple):
        return False, "price became two numbers (a tuple) because of the comma. Python uses a dot for decimals: 14.65."
    if not isinstance(c, float):
        return False, f"price should be a decimal number (float), but it is {type(c).__name__}."
    if abs(c - 14.65) > 1e-9:
        return False, f"price is {c}, but it should be 14.65."
    return True, "Correct! You made a str, an int and a float."
`,
  },
  {
    id: "s1-before-unit-cost",
    session: "Session 1",
    part: "Before class",
    title: "3. Arithmetic: unit production cost",
    learn: `
<p>Python works like a calculator. The arithmetic operators are:</p>
<table>
<thead><tr><th>Operator</th><th>Meaning</th><th>Example</th><th>Result</th></tr></thead>
<tbody>
<tr><td><code>+</code></td><td>add</td><td><code>7 + 2</code></td><td>9</td></tr>
<tr><td><code>-</code></td><td>subtract</td><td><code>7 - 2</code></td><td>5</td></tr>
<tr><td><code>*</code></td><td>multiply</td><td><code>7 * 2</code></td><td>14</td></tr>
<tr><td><code>/</code></td><td>divide</td><td><code>7 / 2</code></td><td>3.5</td></tr>
<tr><td><code>**</code></td><td>power</td><td><code>7 ** 2</code></td><td>49</td></tr>
</tbody></table>
<p>As in maths, <code>*</code> and <code>/</code> are done before <code>+</code> and <code>-</code>. Use brackets <code>( )</code> to choose the order: <code>(2 + 4) / 2</code> is 3, but <code>2 + 4 / 2</code> is 4.</p>
<p>You can calculate with variables too: <code>total = price * units</code>.</p>`,
    statement: `
<p>The unit production cost is the total cost (fixed cost plus variable cost) divided by the number of units produced.</p>
<p>The total fixed cost is <b>$40,000</b>, the total variable cost is <b>$20,000</b>, and <b>30,000</b> units were produced. The variables are ready for you. Replace the <code>___</code> with the formula, so that <code>unit_cost</code> holds the unit production cost.</p>`,
    starter: "fixed_cost = 40000      # total fixed cost ($)\nvariable_cost = 20000   # total variable cost ($)\ntotal_prod = 30000      # units produced\n\nunit_cost = ___\n\nprint('Unit production cost is: ', unit_cost)\n",
    check: NUM + `
def check(ns, code):
    v, err = _num(ns, "unit_cost")
    if err:
        return False, err
    if _close(v, 2.0):
        return True, "Correct! Each unit costs $2.00 to produce."
    if _close(v, 40000 + 20000 / 30000) or _close(v, 20000 + 40000 / 30000):
        return False, f"unit_cost is {v}. Python divided before adding: use brackets so the two costs are added first."
    if _close(v, 60000):
        return False, "unit_cost is 60000: that's the total cost. Divide it by the number of units."
    return False, f"unit_cost is {v}, which is not the expected unit cost."
`,
  },
  {
    id: "s1-before-eoq",
    session: "Session 1",
    part: "Before class",
    title: "4. Input, process, output: EOQ",
    learn: `
<p>Most programs in this course have three blocks:</p>
<ol>
<li><b>Input:</b> store the data in variables.</li>
<li><b>Main process:</b> calculate the result from those variables.</li>
<li><b>Output:</b> show the result with <code>print</code>.</li>
</ol>
<p>The <b>economic order quantity</b> (EOQ) is the order size that balances ordering costs and holding costs:</p>
<p class="f">EOQ = √( 2 · D · O / H )</p>
<p>where D is the annual demand, O the fixed cost per order and H the holding cost per unit per year.</p>
<p>A square root is a power of one half: <code>x ** 0.5</code>, or <code>x ** (1/2)</code> with brackets. Put brackets around everything that goes under the root.</p>`,
    statement: `
<p>A company has an annual demand of <b>20,000</b> units, a holding cost of <b>$5</b> per unit per year and a fixed cost of <b>$30</b> per order. The input and output blocks are done. Replace the <code>___</code> in the main process with the EOQ formula.</p>`,
    starter: "# 1. Input\nD = 20000   # annual demand (units)\nH = 5       # holding cost per unit per year ($)\nO = 30      # fixed cost per order ($)\n\n# 2. Main process\nEOQ = ___\n\n# 3. Output\nprint('The economic order quantity is: ', EOQ)\n",
    check: NUM + `
def check(ns, code):
    v, err = _num(ns, "EOQ")
    if err:
        return False, err
    if _close(v, (2 * 20000 * 30 / 5) ** 0.5):
        return True, "Correct! The EOQ is about 490 units per order."
    if _close(v, 2 * 20000 * 30 / 5):
        return False, f"EOQ is {v}: the square root is missing."
    if _close(v, (2 * 20000 * 30 / 5) / 2) or _close(v, 2 * 20000 * 30 / 5 ** 0.5 / 2):
        return False, f"EOQ is {v}. Watch out: ** 1/2 means (** 1) and then / 2. Put the power in brackets: ** (1/2)."
    if _close(v, 2 * 20000 * 30 / 5 ** 0.5) or _close(v, (2 * 20000 * 30) ** 0.5 / 5):
        return False, f"EOQ is {v}. The root is taken of only part of the formula: put brackets around the whole fraction."
    return False, f"EOQ is {v}, which is not the expected EOQ."
`,
  },
  // ------------------------------------------------------------------ During
  {
    id: "s1-total-demand",
    session: "Session 1",
    part: "During class",
    title: "Ex 1. Total demand",
    statement: `
<p>The table below shows the orders placed by customers for next week. Create a variable for each order named <code>demand_</code> followed by the client's letter (for example <code>demand_A</code>), then compute the total demand and store it in a variable named <code>total_demand</code>.</p>
<table>
<thead><tr><th>ClientID</th><th>Date</th><th>Demand (units)</th></tr></thead>
<tbody>
<tr><td>A</td><td>06-12-2020</td><td>560</td></tr>
<tr><td>B</td><td>06-12-2020</td><td>1152</td></tr>
<tr><td>C</td><td>08-12-2020</td><td>32</td></tr>
<tr><td>D</td><td>10-12-2020</td><td>194</td></tr>
</tbody></table>`,
    starter: "### start your code here ###\n# Step 1: define the variables demand_A, demand_B, demand_C and demand_D\n\n# Step 2: calculate total_demand from these variables\n\n### end your code here ###\nprint('The total demand is: ', total_demand)\n",
    check: `
def check(ns, code):
    expected = {"demand_A": 560, "demand_B": 1152, "demand_C": 32, "demand_D": 194}
    missing = [n for n in expected if n not in ns]
    if missing:
        return False, "I can't find these variables: " + ", ".join(missing) + ". Names must match exactly, including capital letters."
    for n, v in expected.items():
        if ns[n] != v:
            return False, f"{n} is {ns[n]!r}, but the table says something else for this client."
    if "total_demand" not in ns:
        return False, "I can't find a variable named total_demand."
    if abs(ns["total_demand"] - 1938) > 1e-9:
        return False, f"total_demand is {ns['total_demand']!r}, which is not the expected total."
    return True, "Correct! total_demand = 1938 units."
`,
  },
  {
    id: "s1-euclidean",
    session: "Session 1",
    part: "During class",
    title: "Ex 2. Euclidean distance",
    statement: `
<p>Compute the Euclidean distance between a warehouse <b>W = (2.1, 15.3)</b> and a client <b>C = (12.4, 1.7)</b>. Store the result in a variable named <code>euc_dist</code>.</p>
<p>The distance between two points (x<sub>1</sub>, y<sub>1</sub>) and (x<sub>2</sub>, y<sub>2</sub>) is <span class="f">√( (x<sub>2</sub> − x<sub>1</sub>)<sup>2</sup> + (y<sub>2</sub> − y<sub>1</sub>)<sup>2</sup> )</span></p>
<p class="tip">Hint: the power operator in Python is <code>**</code>. For example, <code>3 ** 2</code> is 9. A square root is the same as a power of 0.5.</p>`,
    starter: "### start your code here ###\n# Step 1: define the variables x1, y1, x2 and y2\n\n# Step 2: calculate euc_dist from these variables\n\n### end your code here ###\nprint('The Euclidean distance between the warehouse and the client is: ', euc_dist)\n",
    check: `
def check(ns, code):
    if "euc_dist" not in ns:
        return False, "I can't find a variable named euc_dist."
    v = ns["euc_dist"]
    if not isinstance(v, (int, float)):
        return False, f"euc_dist should be a number, but it is {type(v).__name__}."
    if abs(v - 17.060187572239645) < 1e-6:
        return True, "Correct! The distance is about 17.06."
    if abs(v - 145.525) < 1e-3:
        return False, "Your value is 145.525. That looks like the sum of squares multiplied by 0.5, instead of raised to the power 0.5."
    if abs(v - 291.05) < 1e-3:
        return False, "Your value is 291.05. That is the sum of the squares: one step is still missing."
    return False, f"euc_dist is {v}, which is not the expected distance."
`,
  },
  {
    id: "s1-total-cost",
    session: "Session 1",
    part: "During class",
    title: "Ex 3. Total annual cost",
    statement: `
<p>Calculate the total annual cost of procurement, made of the annual acquisition cost, the total ordering cost and the annual holding cost:</p>
<p class="f">TC = P·D + O·(D / Q) + H·(Q / 2 + SS)</p>
<ul>
<li>P: purchase price per unit = <b>$5.60</b></li>
<li>D: annual demand = <b>15,000</b> units</li>
<li>O: fixed cost per order = <b>$45</b></li>
<li>Q: order quantity = <b>200</b> units</li>
<li>H: holding cost per unit per year = <b>$0.80</b></li>
<li>SS: safety stock = <b>50</b> units</li>
</ul>
<p>Store the result in a variable named <code>total_annual_cost</code>.</p>`,
    starter: "### start your code here ###\n# Step 1: define the variables P, D, O, Q, H and SS\n\n# Step 2: calculate total_annual_cost from these variables\n\n### end your code here ###\nprint('The total annual cost is: ', total_annual_cost)\n",
    check: NUM + `
def check(ns, code):
    v, err = _num(ns, "total_annual_cost")
    if err:
        return False, err
    P, D, O, Q, H, SS = 5.6, 15000, 45, 200, 0.8, 50
    if _close(v, P * D + O * (D / Q) + H * (Q / 2 + SS)):
        return True, "Correct! The total annual cost is $87,495."
    if _close(v, P * D + O * (D / Q) + H * (Q / 2)):
        return False, f"total_annual_cost is {v}: the safety stock is missing from the holding cost."
    if _close(v, P * D + O * (D / Q) + H * Q / 2 + SS):
        return False, f"total_annual_cost is {v}. Only Q / 2 was multiplied by H: put brackets around (Q / 2 + SS)."
    if _close(v, P * D + O * D / Q + H * (Q / 2 + SS) - P * D):
        return False, f"total_annual_cost is {v}: the acquisition cost P·D is missing."
    return False, f"total_annual_cost is {v}, which is not the expected total cost."
`,
  },
  // ------------------------------------------------------------------ After
  {
    id: "s1-after-demand",
    session: "Session 1",
    part: "After class",
    title: "Ex 1. Annual demand",
    statement: RICE_STORY + `
<p>Compute the annual demand for <b>this year</b> and store it in a variable named <code>annual_demand</code>.</p>`,
    starter: START + "print('The annual demand for this year is: ', annual_demand)\n",
    check: NUM + `
def check(ns, code):
    v, err = _num(ns, "annual_demand")
    if err:
        return False, err
    if _close(v, 165000):
        return True, "Correct! This year's demand is 165,000 packages."
    if _close(v, 15000):
        return False, "annual_demand is 15000: that's only the increase. Add it to last year's sales."
    if _close(v, 150000):
        return False, "annual_demand is still last year's sales. Add the 10% growth."
    if _close(v, 150000 * 11) or _close(v, 150000 + 10) or _close(v, 1650000):
        return False, f"annual_demand is {v}. Remember that 10% is 0.10 as a number."
    return False, f"annual_demand is {v}, which is not this year's demand."
`,
  },
  {
    id: "s1-after-holding",
    session: "Session 1",
    part: "After class",
    title: "Ex 2. Unit inventory cost",
    statement: RICE_STORY + `
<p>Compute the unit inventory holding cost per year and store it in a variable named <code>inv_cost</code>.</p>`,
    starter: START + "print('The unit inventory holding cost is: ', inv_cost)\n",
    check: NUM + `
def check(ns, code):
    v, err = _num(ns, "inv_cost")
    if err:
        return False, err
    if _close(v, 0.22 * 5.3):
        return True, "Correct! Holding one package for a year costs $1.166."
    if _close(v, 0.22 * 14.65):
        return False, f"inv_cost is {v}. That uses the selling price: the holding cost is a share of the acquisition cost."
    if _close(v, 22 * 5.3):
        return False, f"inv_cost is {v}. Remember that 22% is 0.22 as a number."
    return False, f"inv_cost is {v}, which is not the expected holding cost."
`,
  },
  {
    id: "s1-eoq-rice",
    session: "Session 1",
    part: "After class",
    title: "Ex 3. EOQ for brown rice",
    statement: RICE_STORY + `
<p>Compute the economic order quantity for the brown rice and store it in a variable named <code>eoq_rice</code>:</p>
<p class="f">EOQ = √( 2 · D · O / H )</p>
<p>where D is the annual demand, O the fixed cost per order and H the unit holding cost.</p>
<p class="tip">Ready for you: <code>annual_demand</code> and <code>inv_cost</code> already hold their correct values from Exercises 1 and 2, so you can use them directly.</p>`,
    starter: START + "print('The EOQ for the 5-kg brown rice is: ', eoq_rice)\n",
    setup: RICE_D + RICE_H,
    check: NUM + `
def check(ns, code):
    v, err = _num(ns, "eoq_rice")
    if err:
        return False, err
    D, O, H = 165000, 45, 0.22 * 5.3
    if _close(v, (2 * D * O / H) ** 0.5):
        return True, "Correct! The EOQ is about 3,569 packages per order."
    if _close(v, 2 * D * O / H):
        return False, f"eoq_rice is {v}: the square root is missing."
    if _close(v, (2 * D * O / H) / 2):
        return False, f"eoq_rice is {v}. Watch out: ** 1/2 means (** 1) and then / 2. Put the power in brackets: ** (1/2)."
    if _close(v, (2 * 150000 * O / H) ** 0.5):
        return False, f"eoq_rice is {v}. That uses last year's sales: use this year's annual_demand."
    if _close(v, (2 * D * O / (0.22 * 14.65)) ** 0.5):
        return False, f"eoq_rice is {v}. H should be the holding cost based on the acquisition cost, which is inv_cost."
    return False, f"eoq_rice is {v}, which is not the expected EOQ."
`,
  },
  {
    id: "s1-after-ordering",
    session: "Session 1",
    part: "After class",
    title: "Ex 4. Total ordering cost",
    statement: RICE_STORY + `
<p>This exercise has two results:</p>
<ol>
<li><code>n_orders</code>: the number of orders to place this year, using <code>annual_demand</code> and <code>eoq_rice</code>.</li>
<li><code>total_order_cost</code>: the total ordering cost, using <code>n_orders</code>.</li>
</ol>
<p class="f">TOC = O · (D / Q)</p>
<p>where Q is the order quantity, so D / Q is the number of orders per year.</p>
<p class="tip">Ready for you: <code>annual_demand</code>, <code>inv_cost</code> and <code>eoq_rice</code> already hold their correct values from Exercises 1 to 3.</p>`,
    starter: START + "print('The number of orders per year is: ', n_orders)\nprint('The total ordering cost is: ', total_order_cost)\n",
    setup: RICE_D + RICE_H + RICE_Q,
    check: NUM + `
def check(ns, code):
    D, O = 165000, 45
    Q = (2 * D * O / (0.22 * 5.3)) ** 0.5
    v, err = _num(ns, "n_orders")
    if err:
        return False, err
    if _close(v, Q / D):
        return False, f"n_orders is {v}: the division is upside down. It's demand divided by order size."
    if not _close(v, D / Q):
        return False, f"n_orders is {v}, which is not the expected number of orders."
    t, err = _num(ns, "total_order_cost")
    if err:
        return False, err
    if not _close(t, O * D / Q):
        return False, f"total_order_cost is {t}. Multiply the number of orders by the cost of one order."
    return True, "Correct! About 46.2 orders per year, for a total ordering cost of about $2,080.57."
`,
  },
  {
    id: "s1-after-total-cost",
    session: "Session 1",
    part: "After class",
    title: "Ex 5. Total inventory management cost",
    statement: RICE_STORY + `
<p>Compute the total annual cost when the order quantity is <code>eoq_rice</code> and there is no safety stock. Store it in a variable named <code>total_cost</code>.</p>
<p class="f">TC = P·D + O·(D / Q) + H·(Q / 2 + SS)</p>
<ul>
<li>P: the purchase price per unit, which for the supermarket is the acquisition cost ($5.30), not the selling price</li>
<li>D: annual demand; O: fixed cost per order; Q: order quantity</li>
<li>H: unit inventory holding cost; SS: safety stock (here 0)</li>
</ul>
<p class="tip">Ready for you: <code>annual_demand</code>, <code>inv_cost</code>, <code>eoq_rice</code>, <code>n_orders</code> and <code>total_order_cost</code> already hold their correct values from Exercises 1 to 4.</p>`,
    starter: START + "print('Total cost: ', total_cost)\n",
    setup: RICE_D + RICE_H + RICE_Q + RICE_N,
    check: NUM + `
def check(ns, code):
    v, err = _num(ns, "total_cost")
    if err:
        return False, err
    D, O, H, P = 165000, 45, 0.22 * 5.3, 5.3
    Q = (2 * D * O / H) ** 0.5
    TOC, HC = O * D / Q, H * Q / 2
    if _close(v, P * D + TOC + HC):
        return True, "Correct! The total cost is about $878,661."
    if _close(v, 14.65 * D + TOC + HC):
        return False, f"total_cost is {v}. That uses the selling price: P is what the supermarket pays, the acquisition cost."
    if _close(v, TOC + HC):
        return False, f"total_cost is {v}: the acquisition cost P·D is missing."
    if _close(v, P * D + TOC + H * Q):
        return False, f"total_cost is {v}. The holding cost uses the average stock, Q / 2."
    if _close(v, P * D + HC) or _close(v, P * D + TOC):
        return False, f"total_cost is {v}: one of the three cost parts is missing."
    return False, f"total_cost is {v}, which is not the expected total cost."
`,
  },
];
