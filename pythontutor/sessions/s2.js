// Session 2 exercises. See s1.js for what each field means.
const START = "### start your code here ###\n\n\n### end your code here ###\n";

export const EXERCISES = [
  {
    id: "s2-rop",
    session: "Session 2",
    part: "During class",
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
    part: "During class",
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
    part: "During class",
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
