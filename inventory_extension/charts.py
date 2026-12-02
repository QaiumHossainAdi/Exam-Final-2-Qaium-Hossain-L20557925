import numpy as np, matplotlib
matplotlib.use("Agg"); import matplotlib.pyplot as plt
r = np.load("results.npz"); F = 320
items = ["Rice", "Oil", "Deterg.", "Towels", "Beans", "Water"]
C = ["#257de0", "#f47230", "#00b894", "#f2a600"]
plt.rcParams.update({"font.family": "DejaVu Sans", "font.size": 9, "axes.spines.top": False,
                     "axes.spines.right": False, "axes.edgecolor": "#999", "axes.labelcolor": "#191919",
                     "xtick.color": "#666", "ytick.color": "#666"})
fig, ax = plt.subplots(1, 2, figsize=(7.2, 2.6), dpi=200)
x = np.arange(6); w = 0.2
for k, (lab, key) in enumerate([("A Unconstrained", "QA"), ("B Video method", "QB"),
                                ("C Shelf+budget+SS", "QC"), ("D Chance-constrained", "QD")]):
    ax[0].bar(x + (k-1.5)*w, r[key], w*0.9, color=C[k], label=lab)
ax[0].set_xticks(x, items); ax[0].set_ylabel("Order quantity Q (units)")
ax[0].set_title("Order quantity by item", fontsize=10, loc="left")
ax[0].legend(frameon=False, fontsize=7); ax[0].yaxis.grid(True, color="#e5e5e5"); ax[0].set_axisbelow(True)
bins = np.arange(296, 356, 2)
for k, (lab, key) in enumerate([("B Video method", "pkB"), ("C Shelf+budget+SS", "pkC"),
                                ("D Chance-constrained", "pkD")]):
    ax[1].hist(r[key], bins=bins, color=C[k+1], alpha=0.75, label=lab, edgecolor="white", linewidth=0.5)
ax[1].axvline(F, color="#191919", lw=1.2, ls="--"); ax[1].text(F+0.8, ax[1].get_ylim()[1]*0.45, "shelf limit\n320 ft", fontsize=7)
ax[1].set_xlabel("Peak shelf occupancy in a simulated year (ft)"); ax[1].set_ylabel("Runs (of 300)")
ax[1].set_title("Simulated peak shelf use", fontsize=10, loc="left"); ax[1].legend(frameon=False, fontsize=7, loc="upper right")
plt.tight_layout(); plt.savefig("fig_results.png")
