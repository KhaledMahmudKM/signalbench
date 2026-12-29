// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  python: String.raw`
import numpy as np
import matplotlib.pyplot as plt

# %% Settings
key = <<$key>>
seconds = <<dur>> / 1000  # length of the tone (s)
shown = seconds * <<tspan>> / 100  # part shown (s)
use_hann = <<?hann>>  # Hann window
fs = 8000  # sampling rate of the telephone network

# %% The two tones of the key
rows = ["123A", "456B", "789C", "*0#D"]
low_tones = [697, 770, 852, 941]
high_tones = [1209, 1336, 1477, 1633]
row = [key in r for r in rows].index(True)
f_low = low_tones[row]
f_high = high_tones[rows[row].index(key)]


def tone(t):
    return np.sin(2 * np.pi * f_low * t) + np.sin(2 * np.pi * f_high * t)


# %% [time] Time domain
t = np.arange(0, shown, 1 / 32000)
plt.figure()
plt.plot(t * 1000, tone(t), linewidth=1)
plt.title("Time domain")
plt.xlabel("Time (ms)")
plt.ylabel("Amplitude (V)")
plt.grid(True)

# %% [freq] Frequency domain
x = tone(np.arange(round(fs * seconds)) / fs)
N = len(x)
window = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(N) / N) if use_hann else np.ones(N)
bins = 2 * np.abs(np.fft.rfft(x * window)) / window.sum()
M = 32768  # zeros are added for a smooth curve
curve = 2 * np.abs(np.fft.rfft(x * window, M)) / window.sum()
plt.figure()
plt.plot(np.arange(M // 2 + 1) * fs / M, curve, label="Interpolated (zero-padded)")
plt.plot(np.arange(N // 2 + 1) * fs / N, bins, "r.", label="FFT bins")
plt.title("Frequency domain")
plt.xlabel("Frequency (Hz)")
plt.ylabel("Amplitude (V)")
plt.xlim(0, fs / 2 * <<span>> / 100)
plt.legend()
plt.grid(True)
print(f"Key {key}: {f_low} Hz and {f_high} Hz")

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
key = <<$key>>;
seconds = <<dur>> / 1000;             % length of the tone (s)
shown = seconds * <<tspan>> / 100;    % part shown (s)
use_hann = <<?hann>>;                % Hann window
fs = 8000;                          % sampling rate of the telephone network

%% The two tones of the key
pad = ['123A'; '456B'; '789C'; '*0#D'];
low_tones = [697 770 852 941];
high_tones = [1209 1336 1477 1633];
[row, col] = find(pad == key);
f_low = low_tones(row); f_high = high_tones(col);
tone = @(t) sin(2*pi*f_low*t) + sin(2*pi*f_high*t);

%% [time] Time domain
t = 0 : 1/32000 : shown;
figure;
plot(t*1000, tone(t));
title('Time domain'); xlabel('Time (ms)'); ylabel('Amplitude (V)'); grid on;

%% [freq] Frequency domain
x = tone((0 : round(fs*seconds)-1) / fs);
N = numel(x);
if use_hann, window = 0.5 - 0.5*cos(2*pi*(0:N-1)/N); else, window = ones(1, N); end
bins = 2 * abs(fft(x .* window)) / sum(window);
M = 32768;                          % zeros are added for a smooth curve
curve = 2 * abs(fft(x .* window, M)) / sum(window);
k = 0 : floor(N/2);
figure;
plot((0:M/2)*fs/M, curve(1:M/2+1), 'b', k*fs/N, bins(k+1), 'r.');
title('Frequency domain'); xlabel('Frequency (Hz)'); ylabel('Amplitude (V)');
legend('Interpolated (zero-padded)', 'FFT bins'); grid on;
xlim([0 fs/2 * <<span>>/100]);
fprintf('Key %s: %d Hz and %d Hz\n', key, f_low, f_high);
`
};
