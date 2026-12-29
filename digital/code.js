// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  vars: function (language) {
    var q = language === "python" ? '"' : "'", text = SB.ui.radio("src") === "bits" ? document.getElementById("bits").value.replace(/[^01]/g, "") :
      Array.from(new TextEncoder().encode(document.getElementById("txt").value), function (b) { return ("0000000" + b.toString(2)).slice(-8); }).join("");
    return { bits: q + (text || "0") + q };
  },
  python: String.raw`
import numpy as np
import matplotlib.pyplot as plt

# %% Settings
bits = <<=bits>>
levels = <<level>>  # 2 (binary) or 4 (4-ary)
rate = <<rb>>  # bit rate (kbps), so times are in ms and frequencies in kHz
cycles = <<cps>>  # carrier cycles per symbol
A = <<amp>>  # amplitude (V)
lowest = <<low>> / 100  # lowest ASK level, as a share of A
ratio = <<ff>>  # highest FSK frequency divided by the lowest
per_cycle = <<spc>>  # samples per cycle

# %% From bits to symbols (Gray code: neighbors differ in one bit)
k = 1 if levels == 2 else 2  # bits per symbol
bits += "0" * (len(bits) % k)
names = ["0", "1"] if levels == 2 else ["00", "01", "11", "10"]
symbols = np.array([names.index(bits[i : i + k]) for i in range(0, len(bits), k)])
symbol_rate = rate / k
fc = symbol_rate * cycles  # carrier frequency (kHz)
steps = np.arange(levels) / (levels - 1)
ask_level = A * (lowest + (1 - lowest) * steps)
psk_phase = np.radians([180, 0] if levels == 2 else [45, 135, 225, 315])
fsk_freq = fc * (1 + (ratio - 1) * steps)
# the FSK phase carries on from one symbol to the next, so the wave has no jumps
start = np.concatenate([[0], np.cumsum(fsk_freq[symbols] / symbol_rate)[:-1]])


# %% The signals
def data(t):
    return np.array([int(b) for b in bits])[np.minimum((t * rate + 1e-9).astype(int), len(bits) - 1)]


def signal(kind, t):
    n = np.minimum((t * symbol_rate + 1e-9).astype(int), len(symbols) - 1)
    s = symbols[n]
    if kind == "ask":
        return ask_level[s] * np.sin(2 * np.pi * fc * t)
    if kind == "psk":
        return A * np.sin(2 * np.pi * fc * t + psk_phase[s])
    return A * np.sin(2 * np.pi * (start[n] + fsk_freq[s] * (t - n / symbol_rate)))


shown = len(symbols) / symbol_rate * <<tspan>> / 100
t = np.linspace(0, shown, int(max(1000, shown * fc * ratio * 30)) + 1)
fs = fc * per_cycle
ts = np.arange(round(len(symbols) * cycles * per_cycle)) / fs


def draw_time(title, y):
    plt.figure()
    plt.plot(t, y, linewidth=1)
    plt.title(title)
    plt.xlabel("Time (ms)")
    plt.ylabel("Amplitude (V)")
    plt.grid(True)


def draw_spectrum(title, x):
    M = max(65536, len(x))  # zeros are added for a smooth curve
    amp = 2 * np.abs(np.fft.rfft(x, M)) / len(x)
    amp[0] /= 2  # 0 Hz has no matching negative frequency
    plt.figure()
    plt.plot(np.arange(len(amp)) * fs / M, amp, linewidth=1)
    plt.title(title)
    plt.xlabel("Frequency (kHz)")
    plt.ylabel("Amplitude (V)")
    plt.xlim(0, fs / 2 * <<span>> / 100)
    plt.grid(True)


# %% [bt] Binary data
draw_time("Binary data", data(t))

# %% [bf] Binary data spectrum
draw_spectrum("Binary data spectrum", data(ts))

# %% [at] ASK signal
draw_time("ASK signal", signal("ask", t))

# %% [af] ASK spectrum
draw_spectrum("ASK spectrum", signal("ask", ts))

# %% [pt] PSK signal
draw_time("PSK signal", signal("psk", t))

# %% [pf] PSK spectrum
draw_spectrum("PSK spectrum", signal("psk", ts))

# %% [ft] FSK signal
draw_time("FSK signal", signal("fsk", t))

# %% [kt] FSK spectrum
draw_spectrum("FSK spectrum", signal("fsk", ts))

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
bits = <<=bits>>;
levels = <<level>>;           % 2 (binary) or 4 (4-ary)
rate = <<rb>>;                % bit rate (kbps), so times are in ms and frequencies in kHz
cycles = <<cps>>;             % carrier cycles per symbol
A = <<amp>>;                  % amplitude (V)
lowest = <<low>> / 100;       % lowest ASK level, as a share of A
ratio = <<ff>>;               % highest FSK frequency divided by the lowest
per_cycle = <<spc>>;          % samples per cycle

%% From bits to symbols (Gray code: neighbors differ in one bit)
k = log2(levels);           % bits per symbol
if mod(numel(bits), k), bits(end+1) = '0'; end
b = bits - '0';
if levels == 2
    symbols = b; psk_phase = [180 0] * pi/180;
else
    pairs = 2*b(1:2:end) + b(2:2:end);      % 00 01 11 10 are symbols 0 1 2 3
    gray = [0 1 3 2]; symbols = gray(pairs + 1); psk_phase = [45 135 225 315] * pi/180;
end
symbol_rate = rate / k;
fc = symbol_rate * cycles;  % carrier frequency (kHz)
steps = (0:levels-1) / (levels-1);
ask_level = A * (lowest + (1 - lowest)*steps);
fsk_freq = fc * (1 + (ratio - 1)*steps);
% the FSK phase carries on from one symbol to the next, so the wave has no jumps
start = [0, cumsum(fsk_freq(symbols + 1) / symbol_rate)];

%% The signals
bit_at = @(t) min(numel(b), floor(t*rate + 1e-9) + 1);
at = @(t) min(numel(symbols), floor(t*symbol_rate + 1e-9) + 1);
data = @(t) b(bit_at(t));
ask = @(t) ask_level(symbols(at(t)) + 1) .* sin(2*pi*fc*t);
psk = @(t) A * sin(2*pi*fc*t + psk_phase(symbols(at(t)) + 1));
fsk = @(t) A * sin(2*pi*(start(at(t)) + fsk_freq(symbols(at(t)) + 1) .* (t - (at(t)-1)/symbol_rate)));
shown = numel(symbols)/symbol_rate * <<tspan>>/100;
t = linspace(0, shown, floor(max(1000, shown*fc*ratio*30)) + 1);
fs = fc * per_cycle;
ts = (0 : round(numel(symbols)*cycles*per_cycle)-1) / fs;
M = max(65536, numel(ts));  % zeros are added for a smooth curve
freq = (0 : floor(M/2)-1) * fs / M;
first = @(v) v(1:numel(freq));
spectrum = @(x) [1, 2*ones(1, numel(freq)-1)] .* first(abs(fft(x, M))) / numel(x);
top = fs/2 * <<span>>/100;

%% [bt] Binary data
figure; plot(t, data(t));
title('Binary data'); xlabel('Time (ms)'); ylabel('Amplitude (V)'); ylim([-0.2 1.5]); grid on;

%% [bf] Binary data spectrum
figure; plot(freq, spectrum(data(ts)));
title('Binary data spectrum'); xlabel('Frequency (kHz)'); ylabel('Amplitude (V)'); xlim([0 top]); grid on;

%% [at] ASK signal
figure; plot(t, ask(t));
title('ASK signal'); xlabel('Time (ms)'); ylabel('Amplitude (V)'); grid on;

%% [af] ASK spectrum
figure; plot(freq, spectrum(ask(ts)));
title('ASK spectrum'); xlabel('Frequency (kHz)'); ylabel('Amplitude (V)'); xlim([0 top]); grid on;

%% [pt] PSK signal
figure; plot(t, psk(t));
title('PSK signal'); xlabel('Time (ms)'); ylabel('Amplitude (V)'); grid on;

%% [pf] PSK spectrum
figure; plot(freq, spectrum(psk(ts)));
title('PSK spectrum'); xlabel('Frequency (kHz)'); ylabel('Amplitude (V)'); xlim([0 top]); grid on;

%% [ft] FSK signal
figure; plot(t, fsk(t));
title('FSK signal'); xlabel('Time (ms)'); ylabel('Amplitude (V)'); grid on;

%% [kt] FSK spectrum
figure; plot(freq, spectrum(fsk(ts)));
title('FSK spectrum'); xlabel('Frequency (kHz)'); ylabel('Amplitude (V)'); xlim([0 top]); grid on;
`
};
