// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  python: String.raw`
import numpy as np
import matplotlib.pyplot as plt

# %% Settings
shape = <<$shape>>  # "rect", "tri" or "saw"
unipolar = <<?level:uni>>  # 0 to 1 V, otherwise -1 to 1 V
harmonics = <<n>>  # highest harmonic
f0 = 1  # frequency of the wave (Hz)
fs = <<fs>>  # sampling rate (samples per second)
seconds = <<dur>>  # length of the signal (s)


# %% The Fourier series
def b(n):
    """Amplitude of harmonic n for a wave from 0 to 1 V."""
    if shape == "saw":
        return -1 / (np.pi * n)
    if n % 2 == 0:
        return 0
    if shape == "rect":
        return 2 / (np.pi * n)
    return 4 / (np.pi * n) ** 2 * (-1) ** ((n - 1) // 2)


size = 1 if unipolar else 2
dc = 0.5 if unipolar else 0
used = [n for n in range(1, harmonics + 1) if b(n) != 0]


def series(t):
    x = np.full(len(t), float(dc))
    for n in used:
        x += size * b(n) * np.sin(2 * np.pi * n * f0 * t)
    return x


t = np.linspace(0, seconds, round(seconds * max(200, 24 * harmonics)) + 1)

# %% [parts] Component signals
plt.figure()
for n in used:
    plt.plot(t, size * b(n) * np.sin(2 * np.pi * n * f0 * t), label=f"H{n}" if n < 10 else None)
if dc:
    plt.axhline(dc, color="tab:blue", label="DC")
plt.title("Component signals")
plt.xlabel("Time (s)")
plt.ylabel("Amplitude (V)")
plt.legend()
plt.grid(True)

# %% [time] Combined signal
u = (t * f0) % 1  # position in the cycle, from 0 to 1
if shape == "rect":
    ideal = np.where(u < 0.5, 1.0, 0.0)
elif shape == "saw":
    ideal = u
else:
    ideal = 0.5 + 0.5 * np.arcsin(np.sin(2 * np.pi * u)) / (np.pi / 2)
ideal = size * ideal + (dc - size / 2)
plt.figure()
plt.plot(t, series(t), label="Sum of harmonics")
plt.plot(t, ideal, "--", color="gray", label="Ideal")
plt.title("Combined signal")
plt.xlabel("Time (s)")
plt.ylabel("Amplitude (V)")
plt.legend()
plt.grid(True)

# %% [freq] Frequency domain
x = series(np.arange(round(fs * seconds)) / fs)
N = len(x)
freq = np.arange(N // 2 + 1) * fs / N
amp = 2 * np.abs(np.fft.rfft(x)) / N
amp[0] /= 2  # 0 Hz has no matching negative frequency
if N % 2 == 0:
    amp[-1] /= 2  # and neither has fs/2
plt.figure()
plt.stem(freq[::seconds], amp[::seconds], "r", markerfmt="r.", basefmt=" ")  # 0, 1, 2, ... Hz
plt.title("Frequency domain")
plt.xlabel("Frequency (Hz)")
plt.ylabel("Amplitude (V)")
plt.xlim(-0.01 * fs / 2, fs / 2 * <<span>> / 100)
plt.grid(True)

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
shape = <<$shape>>;       % 'rect', 'tri' or 'saw'
unipolar = <<?level:uni>>;   % 0 to 1 V, otherwise -1 to 1 V
harmonics = <<n>>;        % highest harmonic
f0 = 1;                 % frequency of the wave (Hz)
fs = <<fs>>;             % sampling rate (samples per second)
seconds = <<dur>>;        % length of the signal (s)

%% The Fourier series: amplitude b(n) of each harmonic, for a wave from 0 to 1 V
n = 1 : harmonics;
odd = mod(n, 2) == 1;
switch shape
    case 'rect', b = odd .* 2 ./ (pi*n);
    case 'tri',  b = odd .* 4 ./ (pi*n).^2 .* (-1).^((n-1)/2); b(~odd) = 0; b = real(b);
    case 'saw',  b = -1 ./ (pi*n);
end
if unipolar, dc = 0.5; else, dc = 0; b = 2*b; end
t = linspace(0, seconds, round(seconds * max(200, 24*harmonics)) + 1);
parts = b' .* sin(2*pi*f0 * n' * t);    % one row for each harmonic

%% [parts] Component signals
figure;
plot(t, parts(b ~= 0, :)); hold on;
if dc, plot([0 seconds], [dc dc], 'b'); end
title('Component signals'); xlabel('Time (s)'); ylabel('Amplitude (V)'); grid on;

%% [time] Combined signal
u = mod(t*f0, 1);       % position in the cycle, from 0 to 1
switch shape
    case 'rect', ideal = double(u < 0.5);
    case 'saw',  ideal = u;
    case 'tri',  ideal = 0.5 + asin(sin(2*pi*u)) / pi;
end
if ~unipolar, ideal = 2*ideal - 1; end
figure;
plot(t, dc + sum(parts, 1), 'b', t, ideal, 'k--');
title('Combined signal'); xlabel('Time (s)'); ylabel('Amplitude (V)');
legend('Sum of harmonics', 'Ideal'); grid on;

%% [freq] Frequency domain
ts = (0 : round(fs*seconds)-1) / fs;
x = dc + b * sin(2*pi*f0 * n' * ts);
N = numel(x);
freq = (0 : floor(N/2)) * fs / N;
amp = 2 * abs(fft(x)) / N;
amp = amp(1:numel(freq));
amp(1) = amp(1)/2;                             % 0 Hz has no matching negative frequency
if mod(N, 2) == 0, amp(end) = amp(end)/2; end  % and neither has fs/2
figure;
stem(freq(1:seconds:end), amp(1:seconds:end), 'r', 'filled', 'MarkerSize', 3);   % 0, 1, 2, ... Hz
title('Frequency domain'); xlabel('Frequency (Hz)'); ylabel('Amplitude (V)'); grid on;
xlim([-0.01*fs/2, fs/2 * <<span>>/100]);
`
};
