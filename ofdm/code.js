// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  note: ["The data and noise are random, so the points differ a little each time."],
  vars: function () { return { bits: { qpsk: 2, qam16: 4, qam64: 6 }[SB.ui.radio("mod")] }; },
  python: String.raw`
import numpy as np
import matplotlib.pyplot as plt

# %% Settings
bits_per_symbol = <<=bits>>  # 2 is QPSK, 4 is 16-QAM, 6 is 64-QAM
spacing = <<df>>  # subcarrier spacing (kHz)
prefix = <<cp>> / 100  # cyclic prefix, as a share of the symbol
delay = <<delay>>  # echo delay (microseconds)
echo = <<echo>> / 100  # echo strength
snr = 10 ** (<<snr>> / 10)  # signal-to-noise ratio
equalizer = <<?fix>>
N = 64  # subcarriers
T = 1000 / spacing  # useful symbol time (microseconds)
Tcp = prefix * T
turn = 0.8  # phase of the echo (rad)

# %% Random QAM points on each subcarrier: one row for each OFDM symbol
rng = np.random.default_rng()
side = 2 ** (bits_per_symbol // 2)
scale = np.sqrt(2 * (side**2 - 1) / 3)
I, Q = rng.integers(0, side, (2, 61, N))
X = ((2 * I - side + 1) + 1j * (2 * Q - side + 1)) / scale

# %% The channel: direct signal, echo and noise
n = np.arange(N)
H = 1 + echo * np.exp(1j * (turn - 2 * np.pi * n * delay / T))
direct = np.fft.ifft(X[1:]) * N
late = np.fft.ifft(X[1:] * np.exp(1j * (turn - 2 * np.pi * n * delay / T))) * N
previous = np.fft.ifft(X[:-1] * np.exp(1j * (turn + 2 * np.pi * n * (Tcp - delay) / T))) * N
# where the echo is later than the prefix, the symbol before still arrives
arriving = np.where(n * T / N < delay - Tcp, previous, late)
noise = np.sqrt(N / snr / 2) * (rng.standard_normal(direct.shape) + 1j * rng.standard_normal(direct.shape))
received = direct + echo * arriving + noise

# %% The receiver
Y = np.fft.fft(received) / N
if equalizer:
    Y = Y / H


def nearest(v):
    return np.clip(np.round((v * scale + side - 1) / 2), 0, side - 1)


wrong = (nearest(Y.real) != I[1:]) | (nearest(Y.imag) != Q[1:])
print(f"Symbol time {T:.1f} us, prefix {Tcp:.2f} us, bit rate {N * bits_per_symbol / (T + Tcp):.2f} Mbit/s")
print(f"Wrong QAM symbols: {100 * wrong.mean():.2f}%")

# %% [con] Received symbols, all subcarriers
plt.figure(figsize=(6, 6))
plt.plot(Y[~wrong].real, Y[~wrong].imag, ".", markersize=2, label="Received")
plt.plot(Y[wrong].real, Y[wrong].imag, "r.", markersize=3, label="Read as the wrong symbol")
grid = (2 * np.arange(side) - side + 1) / scale
plt.plot(*np.meshgrid(grid, grid), "ko", markersize=4)
plt.title("Received symbols, all subcarriers")
plt.xlabel("In-phase (I)")
plt.ylabel("Quadrature (Q)")
plt.axis([-2, 2, -2, 2])
plt.legend(loc="upper right")
plt.grid(True)

# %% [chan] Channel gain at each subcarrier
plt.figure()
plt.plot(n, 20 * np.log10(np.abs(H) + 1e-6), ".-")
plt.title("Channel gain at each subcarrier")
plt.xlabel("Subcarrier")
plt.ylabel("Gain (dB)")
plt.ylim(-30, 10)
plt.grid(True)

# %% [sub] Eight neighboring subcarriers
f = np.linspace(-1, 8, 1000)  # in units of the subcarrier spacing
plt.figure()
for k in range(8):
    plt.plot(f * spacing, np.sinc(f - k), "r" if k == 3 else "tab:blue", linewidth=2 if k == 3 else 0.8)
plt.plot(np.arange(8) * spacing, np.ones(8), "ko", markersize=4)  # each peak is where the others are zero
plt.title("Eight neighboring subcarriers")
plt.xlabel("Frequency (kHz)")
plt.ylabel("Relative amplitude")
plt.grid(True)

# %% [time] One OFDM symbol, with only 12 subcarriers so that the shape can be followed
t = np.linspace(-Tcp, T, 1000)
k = np.arange(1, 13)
x = (X[-1, k] @ np.exp(2j * np.pi * np.outer(k, t) / T)).real / 4
plt.figure()
plt.plot(t, x, label="Symbol")
plt.plot(t[t <= 0], x[t <= 0], color="tab:orange", linewidth=3, label="Cyclic prefix (copied from the end)")
plt.plot(t[t >= T - Tcp], x[t >= T - Tcp], color="tab:orange", linewidth=3)
plt.axvline(delay - Tcp, color="r", linestyle="--", label="Echo of the last symbol ends")
plt.title("One OFDM symbol")
plt.xlabel("Time (microseconds)")
plt.ylabel("Amplitude (V)")
plt.legend()
plt.grid(True)

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
bits_per_symbol = <<=bits>>;      % 2 is QPSK, 4 is 16-QAM, 6 is 64-QAM
spacing = <<df>>;          % subcarrier spacing (kHz)
prefix = <<cp>> / 100;     % cyclic prefix, as a share of the symbol
delay = <<delay>>;         % echo delay (microseconds)
echo_strength = <<echo>> / 100;
snr = 10^(<<snr>>/10);     % signal-to-noise ratio
equalizer = <<?fix>>;
N = 64;                  % subcarriers
T = 1000 / spacing;      % useful symbol time (microseconds)
Tcp = prefix * T;
turn = 0.8;              % phase of the echo (rad)

%% Random QAM points on each subcarrier: one column for each OFDM symbol
side = 2^(bits_per_symbol/2);
scale = sqrt(2*(side^2 - 1)/3);
I = floor(rand(N, 61)*side); Q = floor(rand(N, 61)*side);
X = ((2*I - side + 1) + 1i*(2*Q - side + 1)) / scale;

%% The channel: direct signal, echo and noise
n = (0:N-1)'; all = ones(1, 60);
H = 1 + echo_strength * exp(1i*(turn - 2*pi*n*delay/T));
direct = ifft(X(:, 2:end)) * N;
late = ifft(X(:, 2:end) .* (exp(1i*(turn - 2*pi*n*delay/T)) * all)) * N;
previous = ifft(X(:, 1:end-1) .* (exp(1i*(turn + 2*pi*n*(Tcp - delay)/T)) * all)) * N;
% where the echo is later than the prefix, the symbol before still arrives
arriving = late; early = n*T/N < delay - Tcp;
arriving(early, :) = previous(early, :);
noise = sqrt(N/snr/2) * (randn(N, 60) + 1i*randn(N, 60));
received = direct + echo_strength*arriving + noise;

%% The receiver
Y = fft(received) / N;
if equalizer, Y = Y ./ (H * all); end
nearest = @(v) min(side-1, max(0, round((v*scale + side - 1)/2)));
wrong = nearest(real(Y)) ~= I(:, 2:end) | nearest(imag(Y)) ~= Q(:, 2:end);
fprintf('Symbol time %.1f us, prefix %.2f us, bit rate %.2f Mbit/s\n', T, Tcp, N*bits_per_symbol/(T + Tcp));
fprintf('Wrong QAM symbols: %.2f%%\n', 100*mean(wrong(:)));

%% [con] Received symbols, all subcarriers
figure; plot(real(Y(~wrong)), imag(Y(~wrong)), 'b.', 'MarkerSize', 3); hold on;
plot(real(Y(wrong)), imag(Y(wrong)), 'r.', 'MarkerSize', 4);
[gi, gq] = meshgrid((2*(0:side-1) - side + 1)/scale);
plot(gi(:), gq(:), 'ko', 'MarkerFaceColor', 'k', 'MarkerSize', 4);
title('Received symbols, all subcarriers'); xlabel('In-phase (I)'); ylabel('Quadrature (Q)');
axis([-2 2 -2 2]); axis square; grid on;

%% [chan] Channel gain at each subcarrier
figure; plot(n, 20*log10(abs(H) + 1e-6), '.-');
title('Channel gain at each subcarrier'); xlabel('Subcarrier'); ylabel('Gain (dB)'); ylim([-30 10]); grid on;

%% [sub] Eight neighboring subcarriers
f = linspace(-1, 8, 1000) + 1e-9;    % in units of the subcarrier spacing
figure; hold on;
for k = 0:7
    s = sin(pi*(f - k)) ./ (pi*(f - k));
    if k == 3, plot(f*spacing, s, 'r', 'LineWidth', 2); else, plot(f*spacing, s, 'b'); end
end
plot((0:7)*spacing, ones(1, 8), 'ko', 'MarkerFaceColor', 'k');   % each peak is where the others are zero
title('Eight neighboring subcarriers'); xlabel('Frequency (kHz)'); ylabel('Relative amplitude'); grid on;

%% [time] One OFDM symbol, with only 12 subcarriers so that the shape can be followed
t = linspace(-Tcp, T, 1000);
x = zeros(size(t));
for k = 1:12, x = x + real(X(k+1, end) * exp(2i*pi*k*t/T))/4; end
figure; plot(t, x, 'b'); hold on;
plot(t(t <= 0), x(t <= 0), 'm', 'LineWidth', 3);
plot(t(t >= T-Tcp), x(t >= T-Tcp), 'm', 'LineWidth', 3);
plot([1 1]*(delay - Tcp), [-2 2], 'r--');
title('One OFDM symbol'); xlabel('Time (microseconds)'); ylabel('Amplitude (V)');
legend('Symbol', 'Cyclic prefix', 'Same part at the end', 'Echo of the last symbol ends'); grid on;
`
};
