// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  python: String.raw`
import wave

import numpy as np
import matplotlib.pyplot as plt

# %% Settings
text = <<$txt>>  # the message to hide
sound = <<$cover>>  # "notes", "tone", "noise" or "file"
file_name = "audio.wav"  # used when sound is "file": a 16-bit WAV in the same folder
b = <<low>>  # low bits used in each sample
repeat = <<?fill>>  # repeat the message to fill the sound
damage = <<$harm>>  # "none", "volume", "noise", "lowpass" or "eight"
start = <<start>> / 100  # part shown

# %% The sound, as 16-bit samples
fs = 16000
t = np.arange(3 * fs) / fs
rng = np.random.default_rng()
if sound == "file":
    with wave.open(file_name) as w:
        fs = w.getframerate()
        x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2")[:: w.getnchannels()].astype(int)
else:
    y = np.zeros(len(t))
    if sound == "tone":
        y = 0.5 * np.sin(2 * np.pi * 440 * t)
    elif sound == "noise":
        y = 0.12 * rng.standard_normal(len(t))
    else:  # four notes, with silence between and after
        for begin, f in [(0, 262), (0.45, 330), (0.9, 392), (1.8, 523)]:
            u = t - begin
            on = (u >= 0) & (u <= 0.4)
            shape = np.minimum(1, u / 0.01) * np.exp(-5 * u) * np.minimum(1, (0.4 - u) / 0.05)
            wave_form = np.sin(2 * np.pi * f * u) + 0.4 * np.sin(4 * np.pi * f * u) + 0.2 * np.sin(6 * np.pi * f * u)
            y += np.where(on, 0.4 * shape * wave_form, 0)
    x = np.round(np.clip(y, -1, 0.9999) * 32767).astype(int)

# %% Hide: "SB", the length, then the text, in the lowest bits of the samples
data = text.encode("utf-8")
block = b"SB" + len(data).to_bytes(2, "big") + data
bits = np.unpackbits(np.frombuffer(block, dtype=np.uint8)).astype(int)
if len(bits) > len(x) * b:
    raise SystemExit("The message is too long for this sound.")
if repeat:
    bits = np.resize(bits, len(x) * b)
else:
    bits = np.append(bits, np.zeros(-len(bits) % b, int))
m = bits.reshape(-1, b) @ (2 ** np.arange(b - 1, -1, -1))  # b bits for each sample
sent = x.copy()
sent[: len(m)] = x[: len(m)] // 2**b * 2**b + m

# %% What happens on the way
got = sent
if damage == "volume":  # 1 dB lower
    got = np.round(sent * 0.891).astype(int)
elif damage == "noise":
    got = sent + np.round(rng.standard_normal(len(x))).astype(int)
elif damage == "lowpass":  # remove everything above 6 kHz
    S = np.fft.rfft(sent)
    S[int(6000 / fs * len(x)) :] = 0
    got = np.round(np.fft.irfft(S, len(x))).astype(int)
elif damage == "eight":  # 8 bits per sample
    got = np.round(sent / 256).astype(int) * 256

# %% Read the message back
low = (got[:, None] >> np.arange(b - 1, -1, -1)) & 1
found = np.packbits(low.ravel().astype(np.uint8)).tobytes()
if found[:2] == b"SB":
    print("Message:", found[4 : 4 + int.from_bytes(found[2:4], "big")].decode("utf-8", "replace"))
else:
    print("No message found")
change = sent - x
i = np.arange(41) + min(len(x) - 41, round(start * len(x)))  # the samples shown
if np.any(change):
    print(f"Sound against hidden data: {10 * np.log10(np.sum(x.astype(float)**2) / np.sum(change**2)):.1f} dB")

# %% [time] A few samples, before and after
plt.figure()
plt.plot(i, x[i], color="gray", label="Before")
plt.plot(i, sent[i], ".", label="After")
plt.title("A few samples, before and after")
plt.xlabel("Sample")
plt.ylabel("Value (steps)")
plt.legend()
plt.grid(True)

# %% [diff] Change to each sample
plt.figure()
plt.stem(i, change[i], "r", markerfmt="r.", basefmt="gray")
plt.title("Change to each sample")
plt.xlabel("Sample")
plt.ylabel("Change (steps)")
plt.grid(True)


# %% [freq] Spectrum
def level(v):
    """Average spectrum of pieces of 1024 samples; a full-scale sine wave is 0 dB."""
    pieces = v[: len(v) // 1024 * 1024].reshape(-1, 1024) / 32768
    window = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(1024) / 1024)
    power = np.mean((2 * np.abs(np.fft.rfft(pieces * window, axis=1)) / window.sum()) ** 2, axis=0)
    return 10 * np.log10(power[1:512] + 1e-14)


f = np.arange(1, 512) * fs / 1024 / 1000
plt.figure()
plt.plot(f, level(x), linewidth=1, label="Sound")
plt.plot(f, level(change), "r", linewidth=1, label="Hidden data")
plt.title("Spectrum")
plt.xlabel("Frequency (kHz)")
plt.ylabel("Level (dB)")
plt.legend()
plt.grid(True)


# %% [bit] How often the lowest bit is 1
def ones(v):
    n = round(0.04 * fs)  # 40 ms at a time
    return 100 * np.mean((v & 1)[: len(v) // n * n].reshape(-1, n), axis=1)


middle = (np.arange(len(ones(x))) + 0.5) * round(0.04 * fs) / fs
plt.figure()
plt.plot(middle, ones(x), color="gray", label="Before")
plt.plot(middle, ones(sent), label="After")
plt.title("How often the lowest bit is 1")
plt.xlabel("Time (s)")
plt.ylabel("Share of ones (%)")
plt.ylim(0, 100)
plt.legend()
plt.grid(True)

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
text_in = <<$txt>>;       % the message to hide
sound_name = <<$cover>>;  % 'notes', 'tone', 'noise' or 'file'
file_name = 'audio.wav'; % used when the sound is 'file': a 16-bit WAV in the same folder
b = <<low>>;              % low bits used in each sample
fill_up = <<?fill>>;      % repeat the message to fill the sound
damage = <<$harm>>;       % 'none', 'volume', 'noise', 'lowpass' or 'eight'
start = <<start>> / 100;  % part shown

%% The sound, as 16-bit samples
fs = 16000;
t = (0 : 3*fs-1) / fs;
y = zeros(size(t));
switch sound_name
    case 'file',  [y, fs] = audioread(file_name); y = y(:, 1)' * 32768/32767;
    case 'tone',  y = 0.5*sin(2*pi*440*t);
    case 'noise', y = 0.12*randn(size(t));
    otherwise       % four notes, with silence between and after
        notes = [0 262; 0.45 330; 0.9 392; 1.8 523];    % start time (s) and frequency (Hz)
        for k = 1:4
            u = t - notes(k, 1); f = notes(k, 2);
            shape = min(1, u/0.01) .* exp(-5*u) .* min(1, (0.4 - u)/0.05) .* (u >= 0 & u <= 0.4);
            y = y + 0.4*shape .* (sin(2*pi*f*u) + 0.4*sin(4*pi*f*u) + 0.2*sin(6*pi*f*u));
        end
end
x = round(max(-1, min(0.9999, y)) * 32767);

%% Hide: 'SB', the length, then the text, in the lowest bits of the samples
data = double(unicode2native(text_in, 'UTF-8'));
block = [double('SB'), floor(numel(data)/256), mod(numel(data), 256), data];
bits = reshape((dec2bin(block, 8) - '0')', 1, []);
if numel(bits) > numel(x)*b, error('The message is too long for this sound.'); end
if fill_up
    bits = bits(mod(0 : numel(x)*b-1, numel(bits)) + 1);
else
    bits = [bits, zeros(1, mod(-numel(bits), b))];
end
m = 2.^(b-1:-1:0) * reshape(bits, b, []);       % b bits for each sample
sent = x; k = 1:numel(m);
sent(k) = floor(x(k)/2^b)*2^b + m;

%% What happens on the way
got = sent;
switch damage
    case 'volume',  got = round(sent*0.891);        % 1 dB lower
    case 'noise',   got = sent + round(randn(size(sent)));
    case 'lowpass'  % remove everything above 6 kHz
        S = fft(sent); f = (0:numel(x)-1)*fs/numel(x);
        S(min(f, fs - f) > 6000) = 0; got = round(real(ifft(S)));
    case 'eight',   got = round(sent/256)*256;      % 8 bits per sample
end

%% Read the message back
low = zeros(b, numel(got));
for j = 1:b, low(j, :) = mod(floor(got/2^(b-j)), 2); end
low = low(1 : 8*floor(numel(low)/8));
found = 2.^(7:-1:0) * reshape(low, 8, []);
if isequal(found(1:2), double('SB'))
    fprintf('Message: %s\n', native2unicode(uint8(found(4 + (1 : found(3)*256 + found(4)))), 'UTF-8'));
else
    disp('No message found');
end
change = sent - x;
i = (0:40) + min(numel(x) - 41, round(start*numel(x)));     % the samples shown
if any(change), fprintf('Sound against hidden data: %.1f dB\n', 10*log10(sum(x.^2)/sum(change.^2))); end

%% [time] A few samples, before and after
figure; plot(i, x(i+1), 'k', i, sent(i+1), 'b.');
title('A few samples, before and after'); xlabel('Sample'); ylabel('Value (steps)'); legend('Before', 'After'); grid on;

%% [diff] Change to each sample
figure; stem(i, change(i+1), 'r', 'filled', 'MarkerSize', 3);
title('Change to each sample'); xlabel('Sample'); ylabel('Change (steps)'); grid on;

%% [freq] Spectrum: average of pieces of 1024 samples; a full-scale sine wave is 0 dB
window = 0.5 - 0.5*cos(2*pi*(0:1023)'/1024);
cut = @(v) reshape(v(1 : 1024*floor(numel(v)/1024)), 1024, [])/32768;
power = @(v) mean((2*abs(fft(cut(v) .* repmat(window, 1, floor(numel(v)/1024))))/sum(window)).^2, 2);
P1 = 10*log10(power(x) + 1e-14); P2 = 10*log10(power(change) + 1e-14); k = 2:512;
figure; plot((k-1)*fs/1024/1000, P1(k), 'b', (k-1)*fs/1024/1000, P2(k), 'r');
title('Spectrum'); xlabel('Frequency (kHz)'); ylabel('Level (dB)'); legend('Sound', 'Hidden data'); grid on;

%% [bit] How often the lowest bit is 1
n = round(0.04*fs);                 % 40 ms at a time
ones_in = @(v) 100*mean(reshape(mod(v(1 : n*floor(numel(v)/n)), 2), n, []), 1);
middle = ((1:floor(numel(x)/n)) - 0.5)*n/fs;
figure; plot(middle, ones_in(x), 'k', middle, ones_in(sent), 'b');
title('How often the lowest bit is 1'); xlabel('Time (s)'); ylabel('Share of ones (%)');
legend('Before', 'After'); ylim([0 100]); grid on;
`
};
