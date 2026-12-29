// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  python: String.raw`
import numpy as np
import matplotlib.pyplot as plt

# %% Settings
Pt = <<pt>>  # transmit power (dBm)
Gt = <<gt>>  # transmit antenna gain (dBi)
Gr = <<gr>>  # receive antenna gain (dBi)
f = <<f>> * 1e6  # frequency (Hz)
d = <<d>>  # distance (m)
n = <<n>>  # path loss exponent: 2 in free space, 3 to 4 in buildings and cities
other = <<loss>>  # other losses (dB)
B = <<bw>> * 1e6  # bandwidth (Hz)
F = <<nf>>  # noise figure (dB)
needed = <<need>>  # signal-to-noise ratio the receiver needs (dB)

# %% The link budget
c = 299792458  # speed of light (m/s)


def path_loss(d, n):
    return 20 * np.log10(4 * np.pi * f / c) + 10 * n * np.log10(d)


def received(d, n):
    return Pt + Gt + Gr - path_loss(d, n) - other


def shannon(snr_dB):
    return B * np.log2(1 + 10 ** (snr_dB / 10))


noise = -174 + 10 * np.log10(B) + F
level_needed = noise + needed
Pr = received(d, n)
reach = 10 ** ((received(1, n) - level_needed) / (10 * n))
distance = np.logspace(0, np.ceil(np.log10(max(d, min(reach, 1e9), 10)) + 0.3), 500)  # for the graphs
print(f"Received power: {Pr:.1f} dBm")
print(f"Noise floor:    {noise:.1f} dBm")
print(f"Link margin:    {Pr - level_needed:.1f} dB")
print(f"Range:          {reach:,.0f} m")
print(f"Shannon limit:  {shannon(Pr - noise) / 1e6:.4g} Mbit/s")

# %% [steps] Power along the link
steps = ["Transmitter", "TX antenna", "Path", "Other losses", "RX antenna"]
level = np.cumsum([Pt, Gt, -path_loss(d, n), -other, Gr])
plt.figure()
plt.plot(level, "o-", label="Signal after each step")
for i, v in enumerate(level):
    plt.annotate(f"{v:.1f}", (i, v), xytext=(0, 7), textcoords="offset points", ha="center")
plt.axhline(level_needed, color="tab:orange", linestyle="--", label="Level the receiver needs")
plt.axhline(noise, color="r", linestyle="--", label="Noise floor")
plt.xticks(range(5), steps)
plt.title("Power along the link")
plt.ylabel("Power (dBm)")
plt.legend()
plt.grid(True)

# %% [pow] Received power against distance
plt.figure()
plt.semilogx(distance, received(distance, n), label="Received power")
plt.semilogx(distance, received(distance, 2), color="gray", label="In free space")
plt.axhline(level_needed, color="tab:orange", linestyle="--", label="Level the receiver needs")
plt.axhline(noise, color="r", linestyle="--", label="Noise floor")
plt.semilogx(d, Pr, "ko", label="Your distance")
plt.title("Received power against distance")
plt.xlabel("Distance (m)")
plt.ylabel("Power (dBm)")
plt.legend()
plt.grid(True)

# %% [rate] Highest possible bit rate against distance
plt.figure()
plt.loglog(distance, shannon(received(distance, n) - noise) / 1e6, label="Shannon limit")
plt.loglog(d, shannon(Pr - noise) / 1e6, "ko", label="Now")
plt.title("Highest possible bit rate against distance")
plt.xlabel("Distance (m)")
plt.ylabel("Bit rate (Mbit/s)")
plt.legend()
plt.grid(True)

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
Pt = <<pt>>;              % transmit power (dBm)
Gt = <<gt>>;              % transmit antenna gain (dBi)
Gr = <<gr>>;              % receive antenna gain (dBi)
f = <<f>> * 1e6;          % frequency (Hz)
d = <<d>>;                % distance (m)
n = <<n>>;                % path loss exponent: 2 in free space, 3 to 4 in buildings and cities
other = <<loss>>;         % other losses (dB)
B = <<bw>> * 1e6;         % bandwidth (Hz)
F = <<nf>>;               % noise figure (dB)
needed = <<need>>;        % signal-to-noise ratio the receiver needs (dB)

%% The link budget
c = 299792458;          % speed of light (m/s)
path_loss = @(d, n) 20*log10(4*pi*f/c) + 10*n*log10(d);
received = @(d, n) Pt + Gt + Gr - path_loss(d, n) - other;
shannon = @(snr_dB) B * log2(1 + 10.^(snr_dB/10));
noise = -174 + 10*log10(B) + F;
level_needed = noise + needed;
Pr = received(d, n);
reach = 10^((received(1, n) - level_needed) / (10*n));
distance = logspace(0, ceil(log10(max([d, min(reach, 1e9), 10])) + 0.3), 500);   % for the graphs
fprintf('Received power: %.1f dBm\nNoise floor:    %.1f dBm\n', Pr, noise);
fprintf('Link margin:    %.1f dB\nRange:          %.0f m\n', Pr - level_needed, reach);
fprintf('Shannon limit:  %.4g Mbit/s\n', shannon(Pr - noise)/1e6);

%% [steps] Power along the link
steps = {'Transmitter', 'TX antenna', 'Path', 'Other losses', 'RX antenna'};
level = cumsum([Pt, Gt, -path_loss(d, n), -other, Gr]);
figure; plot(0:4, level, 'bo-', [0 4], level_needed*[1 1], 'm--', [0 4], noise*[1 1], 'r--');
for i = 1:5, text(i-1, level(i) + 4, sprintf('%.1f', level(i)), 'HorizontalAlignment', 'center'); end
set(gca, 'XTick', 0:4, 'XTickLabel', steps); xlim([-0.5 4.5]);
title('Power along the link'); ylabel('Power (dBm)');
legend('Signal after each step', 'Level the receiver needs', 'Noise floor'); grid on;

%% [pow] Received power against distance
ends = distance([1 end]);
figure;
semilogx(distance, received(distance, n), 'b', distance, received(distance, 2), 'k', ...
         ends, level_needed*[1 1], 'm--', ends, noise*[1 1], 'r--', d, Pr, 'ko');
title('Received power against distance'); xlabel('Distance (m)'); ylabel('Power (dBm)');
legend('Received power', 'In free space', 'Level the receiver needs', 'Noise floor', 'Your distance'); grid on;

%% [rate] Highest possible bit rate against distance
figure;
loglog(distance, shannon(received(distance, n) - noise)/1e6, 'b', d, shannon(Pr - noise)/1e6, 'ko');
title('Highest possible bit rate against distance'); xlabel('Distance (m)'); ylabel('Bit rate (Mbit/s)');
legend('Shannon limit', 'Now'); grid on;
`
};
