// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  note: ["The noise is random, so the received points differ a little each time."],
  python: String.raw`
from math import erfc

import numpy as np
import matplotlib.pyplot as plt

# %% Settings
modulation = <<$mod>>  # "bpsk", "qpsk", "psk8", "qam16" or "qam64"
EbN0_dB = <<eb>>  # energy per bit divided by noise density (dB)
shown = <<show>>  # symbols drawn in the constellation


# %% The symbols, with an average energy of 1
def gray(n):
    return n ^ (n >> 1)


def constellation(modulation):
    """Symbol positions as complex numbers, and the bits (as a number) of each."""
    if modulation == "bpsk":
        return np.array([-1, 1]) + 0j, np.array([0, 1])
    if modulation == "psk8":
        i = np.arange(8)
        return np.exp(2j * np.pi * i / 8), gray(i)
    side = {"qpsk": 2, "qam16": 4, "qam64": 8}[modulation]
    i, q = np.divmod(np.arange(side**2), side)
    points = (2 * i - side + 1) + 1j * (2 * q - side + 1)
    return points / np.sqrt(2 * (side**2 - 1) / 3), gray(i) * side + gray(q)


points, codes = constellation(modulation)
k = int(np.log2(len(points)))  # bits per symbol
EbN0 = 10 ** (EbN0_dB / 10)
sigma = np.sqrt(1 / (2 * k * EbN0))  # noise in each direction

# %% Send 240,000 bits, add noise, and pick the nearest symbol
rng = np.random.default_rng()
sent = rng.integers(0, len(points), 240000 // k)
received = points[sent] + sigma * (rng.standard_normal(len(sent)) + 1j * rng.standard_normal(len(sent)))
decided = np.argmin(np.abs(received[:, None] - points), axis=1)
wrong_bits = sum(bin(e).count("1") for e in codes[sent] ^ codes[decided])
ber = wrong_bits / (len(sent) * k)

# %% [con] Constellation
plt.figure(figsize=(6, 6))
right = decided[:shown] == sent[:shown]
part = received[:shown]
plt.plot(part[right].real, part[right].imag, ".", markersize=2, label="Received")
plt.plot(part[~right].real, part[~right].imag, "r.", markersize=3, label="Read as the wrong symbol")
plt.plot(points.real, points.imag, "ko", markersize=5, label="Sent")
for p, c in zip(points, codes):
    plt.annotate(format(c, f"0{k}b"), (p.real, p.imag), xytext=(0, 6), textcoords="offset points", ha="center")
plt.title("Constellation")
plt.xlabel("In-phase (I)")
plt.ylabel("Quadrature (Q)")
plt.axis([-2, 2, -2, 2])
plt.legend(loc="upper right")
plt.grid(True)


# %% Theory: chance of a bit error
def Q(x):
    return 0.5 * erfc(x / np.sqrt(2))


theory = {
    "bpsk": lambda g: Q(np.sqrt(2 * g)),
    "qpsk": lambda g: Q(np.sqrt(2 * g)),
    "psk8": lambda g: 2 / 3 * Q(np.sqrt(6 * g) * np.sin(np.pi / 8)),
    "qam16": lambda g: 0.75 * Q(np.sqrt(0.8 * g)),
    "qam64": lambda g: 7 / 12 * Q(np.sqrt(2 / 7 * g)),
}
print(f"Bit error rate: {ber:.2e} measured, {theory[modulation](EbN0):.2e} in theory")

# %% [ber] Bit error rate
dB = np.arange(-4, 24.01, 0.1)
plt.figure()
for name, formula in theory.items():
    chosen = name == modulation
    curve = [formula(10 ** (v / 10)) for v in dB]
    plt.semilogy(dB, curve, linewidth=2 if chosen else 1, color="tab:blue" if chosen else "silver", label=name + ", theory")
if ber > 0:
    plt.semilogy(EbN0_dB, ber, "ro", label="Measured now")
plt.title("Bit error rate")
plt.xlabel("Eb/N0 (dB)")
plt.ylabel("Bit error rate")
plt.ylim(1e-6, 1)
plt.legend()
plt.grid(True)

# %% [cap] Shannon limit
SNR_dB = np.arange(-6, 36.1, 0.25)
plt.figure()
plt.plot(SNR_dB, np.log2(1 + 10 ** (SNR_dB / 10)), label="Shannon limit")
need_x, need_y = [], []
for name, formula in theory.items():
    bits = int(np.log2(len(constellation(name)[0])))
    fine = np.arange(0, 30, 0.01)  # find the Eb/N0 for 1 error in 100,000 bits
    need = next(v for v in fine if formula(10 ** (v / 10)) <= 1e-5) + 10 * np.log10(bits)
    need_x.append(need)
    need_y.append(bits)
    plt.annotate(name, (need, bits), xytext=(5, -12), textcoords="offset points")
plt.plot(need_x, need_y, "go", label="Needed for 1 error in 100,000 bits")
plt.plot(EbN0_dB + 10 * np.log10(k), k, "ro", label="You are here")
plt.title("Shannon limit")
plt.xlabel("Signal-to-noise ratio Es/N0 (dB)")
plt.ylabel("Bits per second per Hz")
plt.ylim(0, 8)
plt.legend()
plt.grid(True)

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
modulation = <<$mod>>;    % 'bpsk', 'qpsk', 'psk8', 'qam16' or 'qam64'
EbN0_dB = <<eb>>;         % energy per bit divided by noise density (dB)
shown = <<show>>;         % symbols drawn in the constellation

%% The symbols, with an average energy of 1, and the bits (as a number) of each
gray = @(n) bitxor(n, floor(n/2));
switch modulation
    case 'bpsk',  points = [-1 1]; codes = [0 1];
    case 'psk8',  points = exp(2i*pi*(0:7)/8); codes = gray(0:7);
    otherwise
        switch modulation, case 'qpsk', side = 2; case 'qam16', side = 4; case 'qam64', side = 8; end
        i = floor((0:side^2-1)/side); q = mod(0:side^2-1, side);
        points = ((2*i-side+1) + 1i*(2*q-side+1)) / sqrt(2*(side^2-1)/3);
        codes = gray(i)*side + gray(q);
end
k = log2(numel(points));        % bits per symbol
EbN0 = 10^(EbN0_dB/10);
sigma = sqrt(1/(2*k*EbN0));     % noise in each direction

%% Send 240,000 bits, add noise, and pick the nearest symbol
n = 240000/k;
sent = floor(rand(1, n)*numel(points)) + 1;
received = points(sent) + sigma*(randn(1, n) + 1i*randn(1, n));
best = inf(1, n); decided = zeros(1, n);
for m = 1:numel(points)
    d = abs(received - points(m)); closer = d < best;
    best(closer) = d(closer); decided(closer) = m;
end
different = bitxor(codes(sent), codes(decided));
wrong_bits = 0; for b = 1:k, wrong_bits = wrong_bits + sum(bitget(different, b)); end
ber = wrong_bits / (n*k);

%% [con] Constellation
part = 1:min(shown, n); ok = decided(part) == sent(part); z = received(part);
figure; hold on;
plot(real(z(ok)), imag(z(ok)), 'b.', 'MarkerSize', 3);
plot(real(z(~ok)), imag(z(~ok)), 'r.', 'MarkerSize', 4);
plot(real(points), imag(points), 'ko', 'MarkerFaceColor', 'k', 'MarkerSize', 4);
for m = 1:numel(points)
    text(real(points(m)), imag(points(m)) + 0.1, dec2bin(codes(m), k), 'HorizontalAlignment', 'center');
end
title('Constellation'); xlabel('In-phase (I)'); ylabel('Quadrature (Q)');
axis([-2 2 -2 2]); axis square; grid on;

%% Theory: chance of a bit error
Q = @(x) 0.5 * erfc(x/sqrt(2));
names = {'bpsk', 'qpsk', 'psk8', 'qam16', 'qam64'};
bits = [1 2 3 4 6];             % bits per symbol
theory = {@(g) Q(sqrt(2*g)), @(g) Q(sqrt(2*g)), @(g) 2/3*Q(sqrt(6*g)*sin(pi/8)), ...
          @(g) 0.75*Q(sqrt(0.8*g)), @(g) 7/12*Q(sqrt(2/7*g))};
now = find(strcmp(names, modulation));
fprintf('Bit error rate: %.2e measured, %.2e in theory\n', ber, theory{now}(EbN0));

%% [ber] Bit error rate
dB = -4:0.1:24;
figure;
for m = 1:5, semilogy(dB, theory{m}(10.^(dB/10)), 'Color', [0.7 0.7 0.7]); hold on; end
semilogy(dB, theory{now}(10.^(dB/10)), 'b', 'LineWidth', 2);
if ber > 0, semilogy(EbN0_dB, ber, 'ro', 'MarkerFaceColor', 'r'); end
title('Bit error rate'); xlabel('Eb/N0 (dB)'); ylabel('Bit error rate'); ylim([1e-6 1]); grid on;

%% [cap] Shannon limit
SNR_dB = -6:0.25:36;
figure; plot(SNR_dB, log2(1 + 10.^(SNR_dB/10)), 'b'); hold on;
need = zeros(1, 5); fine = 0:0.01:30;
for m = 1:5             % find the Es/N0 for 1 error in 100,000 bits
    need(m) = fine(find(theory{m}(10.^(fine/10)) <= 1e-5, 1)) + 10*log10(bits(m));
    text(need(m) + 0.5, bits(m) - 0.25, names{m});
end
plot(need, bits, 'go', 'MarkerFaceColor', 'g');
plot(EbN0_dB + 10*log10(k), k, 'ro', 'MarkerFaceColor', 'r');
title('Shannon limit'); xlabel('Signal-to-noise ratio Es/N0 (dB)'); ylabel('Bits per second per Hz');
legend('Shannon limit', 'Needed for 1 error in 100,000 bits', 'You are here'); ylim([0 8]); grid on;
`
};
