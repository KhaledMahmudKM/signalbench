// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  python: String.raw`
import numpy as np
import matplotlib.pyplot as plt

# %% Settings
f = <<f>>  # frequency (Hz)
two_tones = <<?src:two>>  # add a second tone at 1.5 times the frequency
A = <<amp>> / 100  # amplitude (V), where full scale is 1 V
fs = <<fs>> * 1000  # sampling rate (samples per second)
bits = <<bits>>  # bits per sample
smooth_output = <<?out:smooth>>  # otherwise a staircase
shown = <<span>> / 1000  # part shown (s)


# %% Sampling and quantization
def signal(t):
    if two_tones:
        return A / 2 * (np.sin(2 * np.pi * f * t) + np.sin(3 * np.pi * f * t))
    return A * np.sin(2 * np.pi * f * t)


levels = 2**bits
step = 2 / levels


def quantize(v):
    code = np.clip(np.floor((v + 1) / step + 1e-9), 0, levels - 1)
    return -1 + step * (code + 0.5)


n = np.arange(int(shown * fs + 1e-9) + 1)
samples = signal(n / fs)
output = quantize(samples)
t = np.linspace(0, shown, 6001)
if smooth_output:  # every sample becomes a sinc pulse, faded at the ends
    k = np.arange(-40, len(n) + 40)
    u = t[:, None] * fs - k
    fade = np.where(np.abs(u) < 33, 0.5 + 0.5 * np.cos(np.pi * u / 33), 0)
    wave = (np.sinc(u) * fade) @ quantize(signal(k / fs))
else:
    wave = quantize(signal(np.floor(t * fs + 1e-9) / fs))

# %% [time] Signal, samples and output
plt.figure()
plt.plot(t * 1000, wave, label="Output")
plt.plot(t * 1000, signal(t), "--", color="gray", label="Original")
plt.plot(n / fs * 1000, samples, "r.", label="Samples")
plt.title("Signal, samples and output")
plt.xlabel("Time (ms)")
plt.ylabel("Amplitude (V)")
plt.legend()
plt.grid(True)

# %% [err] Quantization error at each sample
plt.figure()
plt.stem(n / fs * 1000, output - samples, "r", markerfmt="r.", basefmt=" ")
plt.title("Quantization error at each sample")
plt.xlabel("Time (ms)")
plt.ylabel("Error (V)")
plt.grid(True)

# %% [freq] Spectrum of the digital signal
N = 8192
x = quantize(signal(np.arange(N) / fs))
window = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(N) / N)  # Hann window
amp = 2 * np.abs(np.fft.rfft(x * window)) / window.sum()
amp[[0, -1]] /= 2
plt.figure()
plt.plot(np.arange(N // 2 + 1) * fs / N, np.maximum(-120, 20 * np.log10(amp + 1e-12)), linewidth=1)
plt.title("Spectrum of the digital signal")
plt.xlabel("Frequency (Hz)")
plt.ylabel("Level (dB)")
plt.grid(True)

# %% Signal-to-noise ratio over one second
x = signal(np.arange(round(fs)) / fs)
error = quantize(x) - x
print(f"Signal-to-noise ratio: {10 * np.log10(np.sum(x**2) / np.sum(error**2)):.1f} dB")

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
f = <<f>>;                % frequency (Hz)
two_tones = <<?src:two>>;   % add a second tone at 1.5 times the frequency
A = <<amp>> / 100;        % amplitude (V), where full scale is 1 V
fs = <<fs>> * 1000;       % sampling rate (samples per second)
bits = <<bits>>;          % bits per sample
smooth_output = <<?out:smooth>>;   % otherwise a staircase
shown = <<span>> / 1000;  % part shown (s)

%% Sampling and quantization
if two_tones
    signal = @(t) A/2 * (sin(2*pi*f*t) + sin(3*pi*f*t));
else
    signal = @(t) A * sin(2*pi*f*t);
end
levels = 2^bits;
step = 2 / levels;
quantize = @(v) -1 + step * (min(levels-1, max(0, floor((v + 1)/step + 1e-9))) + 0.5);

n = 0 : floor(shown*fs + 1e-9);
samples = signal(n/fs);
output = quantize(samples);
t = linspace(0, shown, 6001);
if smooth_output        % every sample becomes a sinc pulse, faded at the ends
    wave = zeros(size(t));
    for k = -40 : numel(n)+40
        u = t*fs - k;
        pulse = sin(pi*u) ./ (pi*u); pulse(abs(u) < 1e-9) = 1;
        wave = wave + quantize(signal(k/fs)) * pulse .* (0.5 + 0.5*cos(pi*u/33)) .* (abs(u) < 33);
    end
else
    wave = quantize(signal(floor(t*fs + 1e-9)/fs));
end

%% [time] Signal, samples and output
figure;
plot(t*1000, wave, 'b', t*1000, signal(t), 'k--', n/fs*1000, samples, 'r.');
title('Signal, samples and output'); xlabel('Time (ms)'); ylabel('Amplitude (V)');
legend('Output', 'Original', 'Samples'); grid on;

%% [err] Quantization error at each sample
figure;
stem(n/fs*1000, output - samples, 'r', 'filled', 'MarkerSize', 3);
title('Quantization error at each sample'); xlabel('Time (ms)'); ylabel('Error (V)'); grid on;

%% [freq] Spectrum of the digital signal
N = 8192;
x = quantize(signal((0:N-1)/fs));
window = 0.5 - 0.5*cos(2*pi*(0:N-1)/N);   % Hann window
amp = 2 * abs(fft(x .* window)) / sum(window);
amp = amp(1:N/2+1); amp([1 end]) = amp([1 end])/2;
figure;
plot((0:N/2)*fs/N, max(-120, 20*log10(amp + 1e-12)));
title('Spectrum of the digital signal'); xlabel('Frequency (Hz)'); ylabel('Level (dB)'); grid on;

%% Signal-to-noise ratio over one second
x = signal((0:round(fs)-1)/fs);
err = quantize(x) - x;
fprintf('Signal-to-noise ratio: %.1f dB\n', 10*log10(sum(x.^2)/sum(err.^2)));
`
};
