// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  python: String.raw`
import numpy as np
import matplotlib.pyplot as plt

# %% Settings
a = np.array([<<a0>>, <<a1>>, <<a2>>, <<a3>>, <<a4>>, <<a5>>, <<a6>>, <<a7>>, <<a8>>, <<a9>>, <<a10>>])  # amplitudes of harmonics 0 to 10
direction = <<rot>>  # the beam is rotated by this angle (degrees)
scale = <<$scale>>  # "field", "power" or "db"
opposite = <<?neg:opp>>  # draw negative field strength on the opposite side

# %% The pattern: a sum of cosines of the angle
angle = np.arange(0, 360.1, 0.25)
n = np.arange(len(a))
E = np.cos(np.radians(np.outer(angle - direction, n))) @ a
largest = np.max(np.abs(E))
if scale == "power":
    value, half, label = E**2, largest**2 / 2, "Power"
elif scale == "db":
    value = np.maximum(-40, 20 * np.log10(np.abs(E) / largest + 1e-12))
    half, label = 20 * np.log10(np.sqrt(0.5)), "Power (dB)"
else:
    value, half, label = np.abs(E), largest / np.sqrt(2), "Field strength"

# %% [pattern] Antenna pattern
plt.figure(figsize=(6, 6))
ax = plt.subplot(projection="polar")
turn = np.pi if opposite and scale == "field" else 0
ax.plot(np.radians(angle), np.where(E >= 0, value, np.nan), label="Positive")
ax.plot(np.radians(angle) + turn, np.where(E < 0, value, np.nan), "r", label="Negative (opposite phase)")
ax.set_ylim(-40 if scale == "db" else 0, None)
ax.set_title("Antenna pattern")
ax.legend(loc="lower center", bbox_to_anchor=(0.5, -0.15), ncol=2)

# %% [cut] Pattern against angle
plt.figure()
plt.plot(angle, value, label="Pattern")
plt.axhline(half, linestyle="--", color="gray", label="Half power")
plt.title("Pattern against angle")
plt.xlabel("Angle (degrees)")
plt.ylabel(label)
plt.legend()
plt.grid(True)

# %% [harm] Harmonic amplitudes
plt.figure()
plt.stem(n, a, "r", markerfmt="ro", basefmt="gray")
plt.title("Harmonic amplitudes")
plt.xlabel("Harmonic number n")
plt.ylabel("Amplitude")
plt.grid(True)

# %% Directivity in this plane
mean_power = a[0] ** 2 + np.sum(a[1:] ** 2) / 2
print(f"Directivity: {largest**2 / mean_power:.2f}")

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
a = [<<a0>> <<a1>> <<a2>> <<a3>> <<a4>> <<a5>> <<a6>> <<a7>> <<a8>> <<a9>> <<a10>>];   % amplitudes of harmonics 0 to 10
direction = <<rot>>;      % the beam is rotated by this angle (degrees)
scale = <<$scale>>;       % 'field', 'power' or 'db'
opposite = <<?neg:opp>>;   % draw negative field strength on the opposite side

%% The pattern: a sum of cosines of the angle
angle_deg = 0:0.25:360;
n = 0:10;
E = a * cos(n' * (angle_deg - direction)*pi/180);
largest = max(abs(E));
switch scale
    case 'power', value = E.^2; half = largest^2/2; name = 'Power';
    case 'db',    value = max(-40, 20*log10(abs(E)/largest + 1e-12)); half = -3.01; name = 'Power (dB)';
    otherwise,    value = abs(E); half = largest/sqrt(2); name = 'Field strength';
end

%% [pattern] Antenna pattern
radius = value;
if strcmp(scale, 'db'), radius = value + 40; end        % -40 dB is at the center
turn = pi * (opposite && strcmp(scale, 'field'));
pos = radius; pos(E < 0) = NaN;
neg = radius; neg(E >= 0) = NaN;
figure; polar(angle_deg*pi/180, pos, 'b'); hold on;
polar(angle_deg*pi/180 + turn, neg, 'r');
title('Antenna pattern'); legend('Positive', 'Negative (opposite phase)');

%% [cut] Pattern against angle
figure; plot(angle_deg, value, 'b', [0 360], [half half], 'k--');
title('Pattern against angle'); xlabel('Angle (degrees)'); ylabel(name);
legend('Pattern', 'Half power'); xlim([0 360]); grid on;

%% [harm] Harmonic amplitudes
figure; stem(n, a, 'r', 'filled');
title('Harmonic amplitudes'); xlabel('Harmonic number n'); ylabel('Amplitude'); grid on;

%% Directivity in this plane
fprintf('Directivity: %.2f\n', largest^2 / (a(1)^2 + sum(a(2:end).^2)/2));
`
};
