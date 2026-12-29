// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  vars: function (language) { return { eq: (SB.equation || ["1 + np.cos(t)", "1 + cos(t)"])[language === "python" ? 0 : 1] }; },
  python: String.raw`
import numpy as np
import matplotlib.pyplot as plt

# %% Settings
turns = <<turns>>  # number of full turns


def r(t):
    return <<=eq>>


# %% Calculate r for each angle
t = np.linspace(0, 2 * np.pi * turns, int(np.ceil(1440 * turns)) + 1)
with np.errstate(all="ignore"):
    y = np.broadcast_to(np.asarray(r(t), float), t.shape).copy()
y[~np.isfinite(y)] = np.nan
size = np.nanmax(np.abs(y))
typical = np.nanquantile(np.abs(y), 0.9)
if size > 8 * typical > 0:  # r grows without limit at some angles
    size = 2 * typical

# %% [polar] Polar plot
plt.figure(figsize=(6, 6))
ax = plt.subplot(projection="polar")
ax.plot(t, np.where(y >= 0, y, np.nan), label="r >= 0")
ax.plot(t + np.pi, np.where(y < 0, -y, np.nan), "r", label="r < 0 (drawn on the opposite side)")
ax.set_ylim(0, 1.05 * size)
ax.set_title("Polar plot")
ax.legend(loc="lower center", bbox_to_anchor=(0.5, -0.15), ncol=2)

# %% [line] r against angle
plt.figure()
plt.plot(np.degrees(t), y)
plt.title("r against angle")
plt.xlabel("Angle (degrees)")
plt.ylabel("r")
plt.ylim(-1.05 * size if np.nanmin(y) < 0 else 0, 1.05 * size)
plt.grid(True)

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
turns = <<turns>>;        % number of full turns
r = @(t) <<=eq>>;

%% Calculate r for each angle
t = linspace(0, 2*pi*turns, ceil(1440*turns) + 1);
y = r(t) .* ones(size(t));
y(imag(y) ~= 0 | ~isfinite(y)) = NaN; y = real(y);
largest = max(abs(y)); sorted = sort(abs(y(~isnan(y))));
typical = sorted(floor(0.9*numel(sorted)) + 1);
if typical > 0 && largest > 8*typical   % r grows without limit at some angles
    largest = 2*typical; y(abs(y) > 1.2*largest) = NaN;
end

%% [polar] Polar plot (a negative r is drawn on the opposite side)
figure; polar(t, y, 'b');
title('Polar plot');

%% [line] r against angle
figure; plot(t*180/pi, y);
title('r against angle'); xlabel('Angle (degrees)'); ylabel('r');
ylim(1.05*largest * [-1 1]); grid on;
`
};
