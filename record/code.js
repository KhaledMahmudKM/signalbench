// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  note: ["First press Save WAV in the app, and keep recording.wav in the same folder as this program."],
  python: String.raw`
import wave

import numpy as np
import matplotlib.pyplot as plt

# %% Settings
file_name = "recording.wav"  # made with the Save WAV button; keep it in the same folder
top = <<fmax>>  # highest frequency shown (Hz)
unit = <<$unit>>  # "power", "amp" or "db"
size = <<win>>  # samples in each window of the spectrogram
level_range = <<range>>  # levels shown in the spectrogram (dB)

# %% Read the sound (16-bit WAV)
with wave.open(file_name) as w:
    fs = w.getframerate()
    channels = w.getnchannels()
    y = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2") / 32768
y = y.reshape(-1, channels).mean(axis=1)  # one channel
N = len(y)

# %% [time] Time domain
plt.figure()
plt.plot(np.arange(N) / fs, y, linewidth=0.8)
plt.title("Time domain")
plt.xlabel("Time (s)")
plt.ylabel("Amplitude (V)")
plt.grid(True)

# %% [freq] Frequency domain
M = max(1024, 2 ** int(np.ceil(np.log2(N))))  # zeros are added up to a power of 2
window = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(N) / N)  # Hann window
amp = 2 * np.abs(np.fft.rfft(y * window, M)) / window.sum()
amp[[0, -1]] /= 2
if unit == "power":
    value, label = amp**2 / 2, "Power (W)"
elif unit == "amp":
    value, label = amp, "Amplitude (V)"
else:
    value, label = np.maximum(-120, 20 * np.log10(amp + 1e-12)), "Level (dB)"
plt.figure()
plt.plot(np.arange(M // 2 + 1) * fs / M, value, "r", linewidth=0.8)
plt.title("Frequency domain")
plt.xlabel("Frequency (Hz)")
plt.ylabel(label)
plt.xlim(0, top)
plt.grid(True)

# %% [spec] Spectrogram
columns = int(np.clip(round(N / size * 8), 60, 480))
window = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(size) / size)
padded = np.concatenate([np.zeros(size), y, np.zeros(size)])
level = np.zeros((size // 2, columns))
for c in range(columns):
    start = round((c + 0.5) / columns * N - size / 2) + size
    piece = padded[start : start + size] * window
    level[:, c] = 20 * np.log10(2 * np.abs(np.fft.rfft(piece))[: size // 2] / window.sum() + 1e-9)
high = np.ceil(level[1:].max())
plt.figure()
plt.imshow(level, origin="lower", aspect="auto", extent=(0, N / fs, 0, fs / 2), vmin=high - level_range, vmax=high)
plt.colorbar(label="Level (dB)")
plt.title("Spectrogram")
plt.xlabel("Time (s)")
plt.ylabel("Frequency (Hz)")
plt.ylim(0, min(top, fs / 2))

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
file_name = 'recording.wav';   % made with the Save WAV button; keep it in the same folder
top = <<fmax>>;             % highest frequency shown (Hz)
unit = <<$unit>>;           % 'power', 'amp' or 'db'
len = <<win>>;              % samples in each window of the spectrogram
level_range = <<range>>;      % levels shown in the spectrogram (dB)

%% Read the sound
[y, fs] = audioread(file_name);
y = mean(y, 2)';            % one channel
N = numel(y);

%% [time] Time domain
figure;
plot((0:N-1)/fs, y);
title('Time domain'); xlabel('Time (s)'); ylabel('Amplitude (V)'); grid on;

%% [freq] Frequency domain
M = max(1024, 2^nextpow2(N));              % zeros are added up to a power of 2
window = 0.5 - 0.5*cos(2*pi*(0:N-1)/N);    % Hann window
amp = 2 * abs(fft(y .* window, M)) / sum(window);
amp = amp(1:M/2+1); amp([1 end]) = amp([1 end])/2;
switch unit
    case 'power', value = amp.^2/2; name = 'Power (W)';
    case 'amp',   value = amp;      name = 'Amplitude (V)';
    otherwise,    value = max(-120, 20*log10(amp + 1e-12)); name = 'Level (dB)';
end
figure;
plot((0:M/2)*fs/M, value, 'r');
title('Frequency domain'); xlabel('Frequency (Hz)'); ylabel(name); grid on;
xlim([0 top]);

%% [spec] Spectrogram
columns = min(480, max(60, round(N/len*8)));
window = 0.5 - 0.5*cos(2*pi*(0:len-1)/len);
padded = [zeros(1, len), y, zeros(1, len)];
level = zeros(len/2, columns);
for c = 1:columns
    first = round((c - 0.5)/columns*N - len/2) + len;
    Y = abs(fft(padded(first+1 : first+len) .* window));
    level(:, c) = 20*log10(2*Y(1:len/2)/sum(window) + 1e-9)';
end
high = ceil(max(max(level(2:end, :))));
figure;
imagesc(((1:columns) - 0.5)/columns*N/fs, (0:len/2-1)*fs/len, level, [high-level_range, high]);
axis xy; colorbar;
title('Spectrogram'); xlabel('Time (s)'); ylabel('Frequency (Hz)');
ylim([0 min(top, fs/2)]);
`
};
