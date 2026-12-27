// Exercises for the AI-tutored practice page.
// Each exercise has:
//   id        unique, stable id (used to save progress and by the tutor server)
//   session   which course session it belongs to
//   title     short title
//   statement HTML shown to the student (also sent, without tags, to the tutor)
//   starter   code the editor starts with
//   check     Python source defining check(ns, code) -> (ok: bool, message: str)
//             ns is a dict of the variables the student's code created,
//             code is the student's code as a string.
// No reference solution is stored here: the tutor works out the answer itself,
// so nothing in this file gives the solution code away.

const START = "### start your code here ###\n\n\n### end your code here ###\n";

export const EXERCISES = [
  {
    id: "s1-total-demand",
    session: "Session 1",
    title: "Total demand",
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
    starter: START + "print('The total demand is: ', total_demand)\n",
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
    title: "Euclidean distance",
    statement: `
<p>Compute the Euclidean distance between a warehouse <b>W = (2.1, 15.3)</b> and a client <b>C = (12.4, 1.7)</b>. Store the result in a variable named <code>euc_dist</code>.</p>
<p>The distance between two points (x<sub>1</sub>, y<sub>1</sub>) and (x<sub>2</sub>, y<sub>2</sub>) is <span class="f">√( (x<sub>2</sub> − x<sub>1</sub>)<sup>2</sup> + (y<sub>2</sub> − y<sub>1</sub>)<sup>2</sup> )</span></p>
<p class="tip">Hint: the power operator in Python is <code>**</code>. For example, <code>3 ** 2</code> is 9. A square root is the same as a power of 0.5.</p>`,
    starter: START + "print('The Euclidean distance between the warehouse and the client is: ', euc_dist)\n",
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
    id: "s1-eoq-rice",
    session: "Session 1",
    title: "EOQ for brown rice",
    statement: `
<p>Last year a supermarket sold <b>150,000</b> packages of a 5-kg brown rice product. Sales are expected to grow by <b>10%</b> this year. The acquisition cost is <b>$5.30</b> per package, the ordering cost is <b>$45</b> per order, and the unit holding cost is <b>22%</b> of the acquisition cost.</p>
<p>Compute, in this order:</p>
<ol>
<li><code>annual_demand</code>: this year's demand</li>
<li><code>inv_cost</code>: the unit holding cost per year</li>
<li><code>eoq_rice</code>: the economic order quantity, <span class="f">EOQ = √(2·D·O / H)</span>, where D is annual demand, O the cost per order and H the unit holding cost</li>
</ol>`,
    starter: START + "print('Annual demand: ', annual_demand)\nprint('Unit holding cost: ', inv_cost)\nprint('EOQ: ', eoq_rice)\n",
    check: `
def check(ns, code):
    steps = [("annual_demand", 165000.0, "this year's demand (last year plus 10%)"),
             ("inv_cost", 1.166, "the unit holding cost"),
             ("eoq_rice", 3568.7321357316487, "the EOQ")]
    for name, exp, what in steps:
        if name not in ns:
            return False, f"I can't find a variable named {name} ({what})."
        v = ns[name]
        if not isinstance(v, (int, float)):
            return False, f"{name} should be a number, but it is {type(v).__name__}."
        if abs(v - exp) > 1e-6 * max(1, abs(exp)):
            return False, f"{name} is {v}, which is not the expected value for {what}."
    return True, "Correct! annual_demand = 165,000, inv_cost = 1.166 and the EOQ is about 3,569 packages."
`,
  },
  {
    id: "s2-rop",
    session: "Session 2",
    title: "Reorder point function",
    statement: `
<p>The reorder point (ROP) tells you <i>when</i> to order: place a new order as soon as the inventory on hand falls to the ROP. With constant demand and a fixed lead time:</p>
<p class="f">ROP = d × L</p>
<p>where d is the daily demand and L the lead time in days.</p>
<p>Create a function named <code>ROP</code> that takes two arguments, the daily demand and the lead time, and <b>returns</b> the reorder point.</p>`,
    starter: START + "\n# calling the ROP function with d = 450 and L = 3\nprint('The ROP is: ', ROP(450, 3))\n",
    check: `
def check(ns, code):
    f = ns.get("ROP")
    if f is None:
        return False, "I can't find a function named ROP (capital letters matter)."
    if not callable(f):
        return False, "ROP exists but it is not a function. Did you use def?"
    for d, L in [(450, 3), (100, 5), (12.5, 2)]:
        try:
            r = f(d, L)
        except TypeError as e:
            return False, f"Calling ROP({d}, {L}) failed: {e}"
        if r is None:
            return False, f"ROP({d}, {L}) gave None. The function computes something but does not return it."
        if abs(r - d * L) > 1e-9:
            return False, f"ROP({d}, {L}) returned {r}, which is not the expected reorder point."
    return True, "Correct! ROP(450, 3) = 1350 units."
`,
  },
  {
    id: "s2-discount",
    session: "Session 2",
    title: "Discount policy",
    statement: `
<p>Using <code>if</code>, <code>elif</code> and <code>else</code>, create a function named <code>discount_to_apply</code> that takes the quantity ordered by a client and <b>returns</b> the discount in percent (for example 4 for 4%).</p>
<table>
<thead><tr><th>Order quantity</th><th>Discount</th></tr></thead>
<tbody>
<tr><td>1 – 499</td><td>0 %</td></tr>
<tr><td>500 – 999</td><td>4 %</td></tr>
<tr><td>1000 – 1499</td><td>6 %</td></tr>
<tr><td>1500 – 1999</td><td>9 %</td></tr>
<tr><td>2000 or more</td><td>12 %</td></tr>
</tbody></table>`,
    starter: START + "\nprint('The discount for an order of 1365 units is', discount_to_apply(1365), 'percent')\n",
    check: `
def check(ns, code):
    f = ns.get("discount_to_apply")
    if f is None or not callable(f):
        return False, "I can't find a function named discount_to_apply."
    cases = [(1, 0), (499, 0), (500, 4), (999, 4), (1000, 6), (1365, 6), (1499, 6),
             (1500, 9), (1999, 9), (2000, 12), (5000, 12)]
    if f(500) is not None and abs(f(500) - 0.04) < 1e-9:
        return False, "discount_to_apply(500) returned 0.04. The exercise asks for percent, so 4 for 4%."
    for q, exp in cases:
        r = f(q)
        if r is None:
            return False, f"discount_to_apply({q}) gave None. Check that every branch returns a value."
        if abs(r - exp) > 1e-9:
            return False, f"discount_to_apply({q}) returned {r}, which does not match the table for {q} units."
    return True, "Correct! All the boundaries (499/500, 999/1000, 1499/1500, 1999/2000) work."
`,
  },
  {
    id: "s2-average-demand",
    session: "Session 2",
    title: "Average demand with a loop",
    statement: `
<p>Using a <code>for</code> or <code>while</code> loop, compute the <b>arithmetic mean</b> and the <b>geometric mean</b> of the monthly demand in the list <code>demands</code>. Store them in <code>a_mean</code> and <code>g_mean</code>.</p>
<p class="f">A = (x<sub>1</sub> + x<sub>2</sub> + … + x<sub>n</sub>) / n &nbsp;&nbsp;&nbsp; G = (x<sub>1</sub> · x<sub>2</sub> · … · x<sub>n</sub>)<sup>1/n</sup></p>
<p class="tip">Hint: <code>len(demands)</code> gives the number of elements in the list.</p>`,
    starter: "demands = [12530, 2100, 1956, 1523, 1896, 956, 998, 1632, 1563, 2531, 2100]\nn_demands = len(demands)\n\n" + START + "\nprint('Arithmetic mean demand is: ', a_mean)\nprint('Geometric mean demand is: ', g_mean)\n",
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
];
