// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  needs: { python: "Install once with: pip install numpy matplotlib scipy", matlab: "Needs the Signal Processing Toolbox in MATLAB, or the signal package in GNU Octave." },
  python: String.raw`
import wave

import numpy as np
import matplotlib.pyplot as plt
from scipy.signal import butter, sosfilt, sosfreqz

# %% Settings
source = <<$src>>  # "square", "saw", "two", "hiss", "hum", "white" or "file"
file_name = "audio.wav"  # used when source is "file": a 16-bit WAV in the same folder
f = <<f>>  # frequency of the test signal (Hz)
kind = <<$kind>>  # "lp", "hp", "bp" or "bs"
f1 = <<fc>>  # cut-off frequency, or lower edge of the band (Hz)
f2 = <<fc2>>  # upper edge of the band (Hz)
order = <<order>>
shown = <<span>> / 1000  # part shown (s)

# %% The test signal
fs = 48000
t = np.arange(2 * fs) / fs
rng = np.random.default_rng(3)
if source == "file":
    with wave.open(file_name) as w:
        fs = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2") / 32768
        x = x.reshape(-1, w.getnchannels()).mean(axis=1)
elif source == "square":  # built from harmonics below 20 kHz
    x = sum(2 / (np.pi * k) * np.sin(2 * np.pi * k * f * t) for k in range(1, int(np.ceil(20000 / f)), 2))
elif source == "saw":
    x = sum(-1 / (np.pi * k) * np.sin(2 * np.pi * k * f * t) for k in range(1, int(np.ceil(20000 / f))))
elif source == "two":
    x = 0.4 * np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * min(20000, 10 * f) * t)
elif source == "hiss":
    x = 0.4 * np.sin(2 * np.pi * f * t) + 0.15 * rng.standard_normal(len(t))
elif source == "hum":
    x = 0.3 * np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * 60 * t)
else:
    x = 0.2 * rng.standard_normal(len(t))

# %% The filter
f1 = min(f1, 0.405 * fs)
f2 = max(min(f2, 0.45 * fs), 1.02 * f1)
if kind in ("lp", "hp"):
    sos = butter(order, f1, "lowpass" if kind == "lp" else "highpass", fs=fs, output="sos")
else:
    sos = butter(order, [f1, f2], "bandpass" if kind == "bp" else "bandstop", fs=fs, output="sos")
y = sosfilt(sos, x)

# %% [resp] Frequency response of the filter
freq = np.logspace(np.log10(20), np.log10(min(20000, 0.499 * fs)), 600)
H = sosfreqz(sos, freq, fs=fs)[1]
plt.figure()
plt.semilogx(freq, np.maximum(-100, 20 * np.log10(np.abs(H) + 1e-12)), label="Gain")
plt.axhline(-3, linestyle="--", color="gray", label="-3 dB")
plt.title("Frequency response of the filter")
plt.xlabel("Frequency (Hz)")
plt.ylabel("Gain (dB)")
plt.ylim(-80, 5)
plt.legend()
plt.grid(True, which="both", alpha=0.4)

# %% [time] Time domain
first = 0 if source == "file" else fs // 2  # start after the filter has settled
part = slice(first, first + int(np.ceil(shown * fs)) + 1)
ms = np.arange(len(x[part])) / fs * 1000
plt.figure()
plt.plot(ms, x[part], color="gray", label="Before")
plt.plot(ms, y[part], label="After")
plt.title("Time domain")
plt.xlabel("Time (ms)")
plt.ylabel("Amplitude (V)")
plt.legend()
plt.grid(True)


# %% [freq] Spectrum before and after
def level(v):
    v = v[24000 : 24000 + 32768] if source != "file" else v[:32768]
    window = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(len(v)) / len(v))  # Hann window
    amp = 2 * np.abs(np.fft.rfft(v * window)) / window.sum()
    return np.arange(len(amp)) * fs / len(v), np.maximum(-120, 20 * np.log10(amp + 1e-12))


plt.figure()
plt.semilogx(*level(x), color="gray", linewidth=0.8, label="Before")
plt.semilogx(*level(y), linewidth=0.8, label="After")
plt.title("Spectrum before and after")
plt.xlabel("Frequency (Hz)")
plt.ylabel("Level (dB)")
plt.xlim(20, 20000)
plt.legend()
plt.grid(True, which="both", alpha=0.4)

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
source = <<$src>>;       % 'square', 'saw', 'two', 'hiss', 'hum', 'white' or 'file'
file_name = 'audio.wav'; % used when source is 'file'; keep it in the same folder
f = <<f>>;                % frequency of the test signal (Hz)
kind = <<$kind>>;         % 'lp', 'hp', 'bp' or 'bs'
f1 = <<fc>>;              % cut-off frequency, or lower edge of the band (Hz)
f2 = <<fc2>>;             % upper edge of the band (Hz)
order = <<order>>;
shown = <<span>> / 1000;  % part shown (s)
if exist('OCTAVE_VERSION', 'builtin'), pkg load signal; end

%% The test signal
fs = 48000;
t = (0 : 2*fs-1) / fs;
x = zeros(size(t));
switch source
    case 'file'
        [x, fs] = audioread(file_name); x = mean(x, 2)';
    case 'square'       % built from harmonics below 20 kHz
        for k = 1:2:ceil(20000/f)-1, x = x + 2/(pi*k) * sin(2*pi*k*f*t); end
    case 'saw'
        for k = 1:ceil(20000/f)-1, x = x - 1/(pi*k) * sin(2*pi*k*f*t); end
    case 'two',  x = 0.4*sin(2*pi*f*t) + 0.4*sin(2*pi*min(20000, 10*f)*t);
    case 'hiss', x = 0.4*sin(2*pi*f*t) + 0.15*randn(size(t));
    case 'hum',  x = 0.3*sin(2*pi*f*t) + 0.4*sin(2*pi*60*t);
    otherwise,   x = 0.2*randn(size(t));
end

%% The filter, as second-order sections
f1 = min(f1, 0.405*fs);
f2 = max(min(f2, 0.45*fs), 1.02*f1);
switch kind
    case 'lp', [z, p, k] = butter(order, f1/(fs/2), 'low');
    case 'hp', [z, p, k] = butter(order, f1/(fs/2), 'high');
    case 'bp', [z, p, k] = butter(order, [f1 f2]/(fs/2), 'bandpass');
    case 'bs', [z, p, k] = butter(order, [f1 f2]/(fs/2), 'stop');
end
[sos, g] = zp2sos(z, p, k);
y = x * g;
for i = 1:size(sos, 1), y = filter(sos(i, 1:3), sos(i, 4:6), y); end

%% [resp] Frequency response of the filter
freq = logspace(log10(20), log10(min(20000, 0.499*fs)), 600);
w = exp(-1i*2*pi*freq/fs);      % z^-1 at each frequency
H = g * ones(size(w));
for i = 1:size(sos, 1)
    H = H .* (sos(i,1) + sos(i,2)*w + sos(i,3)*w.^2) ./ (sos(i,4) + sos(i,5)*w + sos(i,6)*w.^2);
end
figure;
semilogx(freq, max(-100, 20*log10(abs(H) + 1e-12)), 'b', [20 20000], [-3 -3], 'k--');
title('Frequency response of the filter'); xlabel('Frequency (Hz)'); ylabel('Gain (dB)');
legend('Gain', '-3 dB'); axis([20 20000 -80 5]); grid on;

%% [time] Time domain
if strcmp(source, 'file'), first = 1; else, first = fs/2 + 1; end   % start after the filter has settled
part = first : min(numel(x), first + ceil(shown*fs));
figure;
plot((part-first)/fs*1000, x(part), 'k', (part-first)/fs*1000, y(part), 'b');
title('Time domain'); xlabel('Time (ms)'); ylabel('Amplitude (V)');
legend('Before', 'After'); grid on;

%% [freq] Spectrum before and after
if strcmp(source, 'file'), first = 1; else, first = 24001; end
part = first : min(numel(x), first + 32767); N = numel(part);
window = 0.5 - 0.5*cos(2*pi*(0:N-1)/N);     % Hann window
level = @(v) max(-120, 20*log10(2*abs(fft(v .* window))/sum(window) + 1e-12));
X = level(x(part)); Y = level(y(part)); k = 2 : floor(N/2);
figure;
semilogx((k-1)*fs/N, X(k), 'k', (k-1)*fs/N, Y(k), 'b');
title('Spectrum before and after'); xlabel('Frequency (Hz)'); ylabel('Level (dB)');
legend('Before', 'After'); axis([20 20000 -120 5]); grid on;
`
};
