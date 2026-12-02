"""
Multi-item store inventory with SHELF-SPACE and BUDGET limits under RANDOM demand.
Extension of the classic EOQ "shelf-space limit" store-inventory problem.

Decision variables per item i:  order quantity Q_i and safety factor z_i
    (continuous-review (Q, r) policy, reorder point r_i = mu_L + z_i * sigma_L)
Cost per item (Hadley-Whitin approximation):
    TC_i = K D/Q + h (Q/2 + z sL) + p (D/Q) sL G(z)
Constraints:
    shelf : sum f_i (Q_i + z_i sL_i) <= F      (peak shelf load right after a delivery)
    budget: sum c_i (Q_i/2 + z_i sL_i) <= B    (average capital tied up in stock)
Solved by a two-multiplier Lagrangian (nested bisection), verified with SLSQP,
then stress-tested with a 365-day Monte Carlo simulation.
"""
import numpy as np
from scipy.stats import norm
from scipy.optimize import minimize

# ---------------- data: 6 products in a small grocery store ----------------
items  = ["Rice 5kg", "Cooking oil", "Detergent", "Paper towels", "Canned beans", "Bottled water"]
D      = np.array([3650, 2920, 1825, 4380, 5475, 9125.])   # annual demand (units)
c      = np.array([12.0, 8.5, 15.0, 6.0, 1.8, 4.5])         # unit cost ($)
K      = np.array([40, 35, 30, 25, 20, 45.])                # ordering cost ($/order)
f      = np.array([0.60, 0.25, 0.40, 0.90, 0.08, 0.55])     # shelf space per unit (ft)
p      = np.array([6.0, 4.0, 7.0, 3.0, 1.0, 2.0])           # shortage (lost margin + goodwill) $/unit
sd_day = np.array([3.0, 2.5, 2.0, 4.5, 5.0, 9.0])           # daily demand std. dev.
L      = np.array([5, 4, 7, 3, 6, 4.])                      # lead time (days)
h      = 0.25 * c                                           # holding cost $/unit/yr
F, B   = 320.0, 2500.0                                      # shelf feet available, $ budget
muL, sL = D/365*L, sd_day*np.sqrt(L)
n = len(D)

G = lambda z: norm.pdf(z) - z*(1-norm.cdf(z))               # standard normal loss function

def cost(Q, z):  return K*D/Q + h*(Q/2 + z*sL) + p*(D/Q)*sL*G(z)
def space(Q, z): return np.sum(f*(Q + z*sL))
def money(Q, z): return np.sum(c*(Q/2 + z*sL))

def solve_given(lam, mu, iters=60):
    """Closed-form stationarity conditions of the Lagrangian, iterated (Hadley-Whitin)."""
    Q = np.sqrt(2*K*D/h); z = np.ones(n)
    for _ in range(iters):
        Q = np.sqrt(2*D*(K + p*sL*G(z)) / (h + 2*lam*f + mu*c))
        tail = np.clip(Q*(h + lam*f + mu*c)/(p*D), 1e-6, 0.5)    # P(stockout per cycle)
        z = norm.ppf(1 - tail)
    return Q, z

def lam_for(mu):
    Q, z = solve_given(0, mu)
    if space(Q, z) <= F: return 0.0
    lo, hi = 0.0, 50.0
    for _ in range(35):
        m = (lo+hi)/2
        Q, z = solve_given(m, mu)
        lo, hi = (m, hi) if space(Q, z) > F else (lo, m)
    return hi

def solve_constrained(use_space=True, use_budget=True):
    lam_f = (lambda mu: lam_for(mu)) if use_space else (lambda mu: 0.0)
    mu = 0.0
    if use_budget:
        Q, z = solve_given(lam_f(0), 0)
        if money(Q, z) > B:
            lo, hi = 0.0, 100.0
            for _ in range(35):
                m = (lo+hi)/2
                Q, z = solve_given(lam_f(m), m)
                lo, hi = (m, hi) if money(Q, z) > B else (lo, m)
            mu = hi
    lam = lam_f(mu)
    Q, z = solve_given(lam, mu)
    return Q, z, lam, mu

def slsqp_check():
    x0 = np.r_[np.sqrt(2*K*D/h)*0.2, np.ones(n)]
    obj = lambda x: cost(x[:n], x[n:]).sum()
    cons = [{"type": "ineq", "fun": lambda x: F - space(x[:n], x[n:])},
            {"type": "ineq", "fun": lambda x: B - money(x[:n], x[n:])}]
    bnds = [(1, None)]*n + [(-1, 4)]*n
    r = minimize(obj, x0, method="SLSQP", bounds=bnds, constraints=cons, options={"maxiter": 500, "ftol": 1e-10})
    return r.x[:n], r.x[n:], r.fun

def simulate(Q, r, days=365, reps=300, seed=7):
    """Daily-review simulation of (Q, r): normal daily demand, lost sales, fixed lead time."""
    rng = np.random.default_rng(seed)
    Q = np.round(Q); r = np.round(r)
    out = {k: np.zeros((reps, n)) for k in ["fill", "cost", "peak"]}
    peak_total = np.zeros(reps)
    for k in range(reps):
        on = r + Q*0.5; pipe = [[] for _ in range(n)]; orders = np.zeros(n)
        lost = np.zeros(n); sold = np.zeros(n); hold = np.zeros(n); pk = np.zeros(n); shelf_daily = []
        dem = np.maximum(0, rng.normal(D/365, sd_day, size=(days, n)))
        for t in range(days):
            for i in range(n):                     # receive orders
                if pipe[i] and pipe[i][0][0] == t:
                    on[i] += pipe[i].pop(0)[1]
            pk = np.maximum(pk, on); shelf_daily.append(np.sum(f*on))
            s = np.minimum(on, dem[t]); lost += dem[t]-s; sold += s; on -= s; hold += on
            for i in range(n):                     # reorder decision on inventory position
                ip = on[i] + sum(q for _, q in pipe[i])
                if ip <= r[i]:
                    pipe[i].append((t + int(L[i]), Q[i])); orders[i] += 1
        out["fill"][k] = sold/(sold+lost)
        out["cost"][k] = K*orders + h*hold/days + p*lost
        out["peak"][k] = pk
        peak_total[k] = np.max(shelf_daily)
    return {k: v.mean(0) for k, v in out.items()}, peak_total

if __name__ == "__main__":
    np.set_printoptions(precision=1, suppress=True)
    print("="*78); print(" MULTI-ITEM STORE INVENTORY: SHELF SPACE + BUDGET + RANDOM DEMAND"); print("="*78)
    print(f"Shelf space F = {F:.0f} ft   Budget B = ${B:,.0f}   Items = {n}\n")

    # Scenario A: unconstrained stochastic (Q,r)
    QA, zA = solve_given(0, 0)
    # Scenario B: textbook/video method -> deterministic EOQ with shelf limit only, no safety stock
    Q0 = np.sqrt(2*K*D/h)
    lo, hi = 0, 50
    for _ in range(60):
        m = (lo+hi)/2; Qm = np.sqrt(2*K*D/(h+2*m*f))
        lo, hi = (m, hi) if np.sum(f*Qm) > F else (lo, m)
    QB, zB = np.sqrt(2*K*D/(h+2*hi*f)), np.zeros(n)
    # Scenario C: extension -> joint (Q,z) with shelf + budget
    QC, zC, lam, mu = solve_constrained()
    QS, zS, fS = slsqp_check()

    rows = [("A  Unconstrained (Q,r)", QA, zA), ("B  Video method: EOQ + shelf only", QB, zB),
            ("C  Extension: shelf + budget + SS", QC, zC)]
    print(f"{'Scenario':36s}{'Cost $/yr':>11s}{'Shelf ft':>10s}{'Avg $ inv':>11s}  Feasible?")
    for name, Q, z in rows:
        ok = space(Q, z) <= F+1e-6 and money(Q, z) <= B+1e-6
        print(f"{name:36s}{cost(Q,z).sum():11,.0f}{space(Q,z):10.1f}{money(Q,z):11,.0f}  {'YES' if ok else 'NO'}")
    print(f"\nLagrange multipliers: lambda(shelf) = {lam:.4f} $/ft/yr, mu(budget) = {mu:.4f} $/$")
    print(f"SLSQP cross-check cost = {fS:,.1f}  vs Lagrangian = {cost(QC,zC).sum():,.1f}  "
          f"(gap {100*(cost(QC,zC).sum()-fS)/fS:+.3f}%)\n")

    print(f"{'Item':15s}{'EOQ':>7s}{'Q_A':>7s}{'Q_B':>7s}{'Q_C':>7s}{'z_C':>6s}{'r_C':>7s}{'SS_C':>6s}")
    for i in range(n):
        print(f"{items[i]:15s}{Q0[i]:7.0f}{QA[i]:7.0f}{QB[i]:7.0f}{QC[i]:7.0f}{zC[i]:6.2f}"
              f"{muL[i]+zC[i]*sL[i]:7.0f}{zC[i]*sL[i]:6.0f}")

    print("\nMonte Carlo validation (300 runs x 365 days):")
    sims = {}
    for name, Q, z in rows:
        res, pk = simulate(Q, muL + z*sL); sims[name] = (res, pk)
        print(f"  {name:36s} cost ${res['cost'].sum():8,.0f}  fill rate {100*np.average(res['fill'],weights=D):5.1f}%"
              f"  max shelf {np.mean(pk):6.1f} ft  P(shelf>{F:.0f}ft) = {100*np.mean(pk>F):4.1f}%")
    # Scenario D: chance-constrained refinement -> derate shelf capacity until P(overflow) <= 5%
    global_F = F
    lo_F, hi_F = 240.0, F                     # bisection on the derated shelf capacity
    for _ in range(7):
        Feff = (lo_F + hi_F) / 2
        globals()["F"] = Feff
        QD, zD, lamD, muD = solve_constrained()
        _, pk = simulate(QD, muL + zD*sL, reps=100, seed=11)
        lo_F, hi_F = (Feff, hi_F) if np.mean(pk > global_F) <= 0.05 else (lo_F, Feff)
    Feff = lo_F; globals()["F"] = Feff
    QD, zD, lamD, muD = solve_constrained()
    globals()["F"] = global_F
    resD, pkD = simulate(QD, muL + zD*sL)
    print(f"  {'D  Chance-constrained (F_eff=%.0f ft)' % Feff:36s} cost ${resD['cost'].sum():8,.0f}  fill rate "
          f"{100*np.average(resD['fill'],weights=D):5.1f}%  max shelf {np.mean(pkD):6.1f} ft  P(shelf>{F:.0f}ft) = {100*np.mean(pkD>F):4.1f}%")
    print(f"     model cost D = ${cost(QD,zD).sum():,.0f}/yr, avg $ inv = ${money(QD,zD):,.0f}; Q_D = {np.round(QD)}")
    np.savez("results.npz", QD=QD, zD=zD, Feff=Feff, pkD=pkD, fillD=resD["fill"], QA=QA, zA=zA, QB=QB, zB=zB, QC=QC, zC=zC, Q0=Q0, lam=lam, mu=mu,
             fillA=sims[rows[0][0]][0]["fill"], fillB=sims[rows[1][0]][0]["fill"], fillC=sims[rows[2][0]][0]["fill"],
             pkA=sims[rows[0][0]][1], pkB=sims[rows[1][0]][1], pkC=sims[rows[2][0]][1])
