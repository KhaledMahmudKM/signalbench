// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  vars: function (language) {
    var q = language === "python" ? '"' : "'", out = {};
    ["data", "pn"].forEach(function (id) { out[id] = q + (document.getElementById(id).value.replace(/[^01]/g, "") || "1") + q; });
    return out;
  },
  python: String.raw`
import numpy as np
import matplotlib.pyplot as plt

# %% Settings
data = <<=data>>
pn = <<=pn>>  # spreading code, one chip for each digit
rate = <<rate>> / 1000  # bit rate (kbps), so times are in ms and frequencies in kHz
jammer = <<jam>>  # amplitude of the jammer (V)
receiver = <<$rx>>  # "same", "other" or "late" code
per_chip = <<spc>>  # samples per chip

# %% Spread, transmit and despread
b = np.array([1 if d == "1" else -1 for d in data])
c = np.array([1 if d == "1" else -1 for d in pn])
L = len(c)
chip_rate = rate * L
fs = chip_rate * per_chip
N = len(b) * L * per_chip
t = np.arange(N) / fs
bits = np.repeat(b, L * per_chip)
code = np.repeat(np.tile(c, len(b)), per_chip)
air = bits * code + jammer * np.sin(2 * np.pi * chip_rate / 4 * (np.arange(N) + 0.5) / fs)
if receiver == "late":
    local = np.roll(c, 1)  # one chip late
elif receiver == "other":
    local = c * (-1) ** np.arange(L)  # a different code
else:
    local = c
out = air * np.repeat(np.tile(local, len(b)), per_chip)
average = out.reshape(len(b), -1).mean(axis=1)  # one value for each bit
print("Sent:    ", data)
print("Received:", "".join("1" if a > 0.1 else "0" if a < -0.1 else "?" for a in average))


def draw_time(title, y):
    plt.figure()
    plt.stairs(y, np.arange(N + 1) / fs, baseline=None, linewidth=1.5, zorder=3)
    plt.title(title)
    plt.xlabel("Time (ms)")
    plt.ylabel("Amplitude (V)")
    plt.xlim(0, N / fs * <<tspan>> / 100)
    plt.ylim(-1.15 * np.max(np.abs(y)), 1.15 * np.max(np.abs(y)))
    plt.grid(True)


def draw_spectrum(title, y, lines=False):
    M = N if lines else max(65536, N)  # zeros are added for a smooth curve
    amp = 2 * np.abs(np.fft.rfft(y, M)) / N
    amp[0] /= 2  # 0 Hz has no matching negative frequency
    if M % 2 == 0:
        amp[-1] /= 2  # and neither has fs/2
    freq = np.arange(len(amp)) * fs / M
    plt.figure()
    if lines:
        plt.stem(freq, amp, "r", markerfmt="r.", basefmt=" ")
    else:
        plt.plot(freq, amp, linewidth=1)
    plt.title(title)
    plt.xlabel("Frequency (kHz)")
    plt.ylabel("Amplitude (V)")
    plt.xlim(0, fs / 2 * <<span>> / 100)
    plt.grid(True)


# %% [dt] Data bits
draw_time("Data bits", bits)

# %% [df] Data spectrum
draw_spectrum("Data spectrum", bits)

# %% [ct] PN code
draw_time("PN code", code)

# %% [cf] PN code spectrum
draw_spectrum("PN code spectrum", code, lines=True)

# %% [st] Signal on the air
draw_time("Signal on the air", air)

# %% [sf] Spectrum on the air
draw_spectrum("Spectrum on the air", air)

# %% [rt] Despread at the receiver
draw_time("Despread at the receiver", out)
plt.plot((np.arange(len(b)) + 0.5) / rate, average, "ro", label="Average over each bit")
plt.legend()

# %% [rf] Despread spectrum
draw_spectrum("Despread spectrum", out)

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
data = <<=data>>;
pn = <<=pn>>;             % spreading code, one chip for each digit
rate = <<rate>> / 1000;   % bit rate (kbps), so times are in ms and frequencies in kHz
jammer = <<jam>>;         % amplitude of the jammer (V)
receiver = <<$rx>>;       % 'same', 'other' or 'late' code
per_chip = <<spc>>;       % samples per chip

%% Spread, transmit and despread
b = 2*(data - '0') - 1;
c = 2*(pn - '0') - 1;
L = numel(c);
chip_rate = rate * L;
fs = chip_rate * per_chip;
hold_for = @(v, n) reshape(ones(n, 1) * v, 1, []);     % repeat each value n times
bits = hold_for(b, L*per_chip);
code = hold_for(repmat(c, 1, numel(b)), per_chip);
N = numel(bits);
air = bits .* code + jammer * sin(2*pi*chip_rate/4*((0:N-1) + 0.5)/fs);
switch receiver
    case 'late',  local = c([end, 1:end-1]);            % one chip late
    case 'other', local = c .* (-1).^(0:L-1);           % a different code
    otherwise,    local = c;
end
out = air .* hold_for(repmat(local, 1, numel(b)), per_chip);
average = mean(reshape(out, [], numel(b)), 1);          % one value for each bit
marks = '0?1';
fprintf('Sent:     %s\nReceived: %s\n', data, marks((average > 0.1) - (average < -0.1) + 2));

% each sample is drawn as a step
x = reshape([0:N-1; 1:N], 1, []) / fs;
M = max(65536, N);          % zeros are added for a smooth curve
freq = (0 : floor(M/2)-1) * fs / M;
first = @(v) v(1:numel(freq));
spectrum = @(y) [1, 2*ones(1, numel(freq)-1)] .* first(abs(fft(y, M))) / N;
shown = N/fs * <<tspan>>/100;
top = fs/2 * <<span>>/100;

%% [dt] Data bits
figure; plot(x, hold_for(bits, 2));
title('Data bits'); xlabel('Time (ms)'); ylabel('Amplitude (V)'); axis([0 shown -1.3 1.3]); grid on;

%% [df] Data spectrum
figure; plot(freq, spectrum(bits));
title('Data spectrum'); xlabel('Frequency (kHz)'); ylabel('Amplitude (V)'); xlim([0 top]); grid on;

%% [ct] PN code
figure; plot(x, hold_for(code, 2));
title('PN code'); xlabel('Time (ms)'); ylabel('Amplitude (V)'); axis([0 shown -1.3 1.3]); grid on;

%% [cf] PN code spectrum
k = 0 : floor(N/2);         % the code repeats, so it has separate lines
amp = 2 * abs(fft(code)) / N; amp(1) = amp(1)/2;
if mod(N, 2) == 0, amp(N/2+1) = amp(N/2+1)/2; end
figure; stem(k*fs/N, amp(k+1), 'r', 'filled', 'MarkerSize', 3);
title('PN code spectrum'); xlabel('Frequency (kHz)'); ylabel('Amplitude (V)'); xlim([0 top]); grid on;

%% [st] Signal on the air
figure; plot(x, hold_for(air, 2));
title('Signal on the air'); xlabel('Time (ms)'); ylabel('Amplitude (V)'); xlim([0 shown]); grid on;

%% [sf] Spectrum on the air
figure; plot(freq, spectrum(air));
title('Spectrum on the air'); xlabel('Frequency (kHz)'); ylabel('Amplitude (V)'); xlim([0 top]); grid on;

%% [rt] Despread at the receiver
figure; plot(x, hold_for(out, 2), 'b', ((1:numel(b)) - 0.5)/rate, average, 'ro');
title('Despread at the receiver'); xlabel('Time (ms)'); ylabel('Amplitude (V)');
legend('Despread', 'Average over each bit'); xlim([0 shown]); grid on;

%% [rf] Despread spectrum
figure; plot(freq, spectrum(out));
title('Despread spectrum'); xlabel('Frequency (kHz)'); ylabel('Amplitude (V)'); xlim([0 top]); grid on;
`
};
