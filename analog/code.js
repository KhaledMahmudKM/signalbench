// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  python: String.raw`
import numpy as np
import matplotlib.pyplot as plt

# %% Settings
kind = <<$type>>  # "am", "dsb" or "fm"
Am, fm = <<am>>, <<fm>>  # message amplitude (V) and frequency (Hz)
Ac, fc = <<ac>>, <<fc>>  # carrier amplitude (V) and frequency (Hz)
kf = <<kf>>  # FM sensitivity (Hz per V)
fs = <<fs>>  # sampling rate (samples per second)
seconds = <<dur>>  # length of the signal (s)


# %% Message, carrier and modulated signal
def message(t):
    return Am * np.sin(2 * np.pi * fm * t)


def carrier(t):
    return Ac * np.sin(2 * np.pi * fc * t)


def modulated(t):
    if kind == "am":
        return (Ac + message(t)) * np.sin(2 * np.pi * fc * t)
    if kind == "dsb":
        return message(t) * carrier(t)
    beta = kf * Am / fm  # modulation index
    return Ac * np.sin(2 * np.pi * fc * t + beta * (1 - np.cos(2 * np.pi * fm * t)))


def spectrum(x):
    """One-sided amplitude spectrum: a 10 V sine wave reads 10 V."""
    N = len(x)
    amp = 2 * np.abs(np.fft.rfft(x)) / N
    amp[0] /= 2  # 0 Hz has no matching negative frequency
    if N % 2 == 0:
        amp[-1] /= 2  # and neither has fs/2
    return np.arange(len(amp)) * fs / N, amp


t = np.linspace(0, seconds, int(seconds * (fc + kf * Am) * 24) + 1)
ts = np.arange(round(fs * seconds)) / fs


def draw_time(title, signal):
    plt.figure()
    plt.plot(t, signal(t), linewidth=1)
    plt.title(title)
    plt.xlabel("Time (s)")
    plt.ylabel("Amplitude (V)")
    plt.grid(True)


def draw_spectrum(title, signal):
    plt.figure()
    plt.stem(*spectrum(signal(ts)), "r", markerfmt="r.", basefmt=" ")
    plt.title(title)
    plt.xlabel("Frequency (Hz)")
    plt.ylabel("Amplitude (V)")
    plt.xlim(0, fs / 2 * <<span>> / 100)
    plt.grid(True)


# %% [mt] Message
draw_time("Message", message)

# %% [mf] Message spectrum
draw_spectrum("Message spectrum", message)

# %% [ct] Carrier
draw_time("Carrier", carrier)

# %% [cf] Carrier spectrum
draw_spectrum("Carrier spectrum", carrier)

# %% [st] Modulated signal
draw_time("Modulated signal", modulated)
if kind == "am":
    envelope = np.abs(Ac + message(t))
elif kind == "dsb":
    envelope = np.abs(Ac * message(t))
else:
    envelope = np.full(len(t), float(Ac))
plt.plot(t, envelope, "--", color="tab:orange", label="Envelope")
plt.plot(t, -envelope, "--", color="tab:orange")
plt.legend()

# %% [sf] Modulated spectrum
draw_spectrum("Modulated spectrum", modulated)

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
kind = <<$type>>;             % 'am', 'dsb' or 'fm'
Am = <<am>>;  fm = <<fm>>;      % message amplitude (V) and frequency (Hz)
Ac = <<ac>>;  fc = <<fc>>;      % carrier amplitude (V) and frequency (Hz)
kf = <<kf>>;                  % FM sensitivity (Hz per V)
fs = <<fs>>;                  % sampling rate (samples per second)
seconds = <<dur>>;            % length of the signal (s)

%% Message, carrier and modulated signal
message = @(t) Am * sin(2*pi*fm*t);
carrier = @(t) Ac * sin(2*pi*fc*t);
switch kind
    case 'am'
        modulated = @(t) (Ac + message(t)) .* sin(2*pi*fc*t);
        envelope = @(t) abs(Ac + message(t));
    case 'dsb'
        modulated = @(t) message(t) .* carrier(t);
        envelope = @(t) abs(Ac * message(t));
    case 'fm'
        beta = kf * Am / fm;    % modulation index
        modulated = @(t) Ac * sin(2*pi*fc*t + beta*(1 - cos(2*pi*fm*t)));
        envelope = @(t) Ac * ones(size(t));
end
t = linspace(0, seconds, floor(seconds*(fc + kf*Am)*24) + 1);
ts = (0 : round(fs*seconds)-1) / fs;

%% One-sided amplitude spectrum: a 10 V sine wave reads 10 V
N = numel(ts);
freq = (0 : floor(N/2)) * fs / N;
double_it = 2 * ones(size(freq));   % add the matching negative frequency
double_it(1) = 1;                   % 0 Hz has none
if mod(N, 2) == 0, double_it(end) = 1; end   % and neither has fs/2
first = @(v) v(1:numel(freq));
spectrum = @(x) double_it .* first(abs(fft(x)))/N;
top = fs/2 * <<span>>/100;

%% [mt] Message
figure; plot(t, message(t));
title('Message'); xlabel('Time (s)'); ylabel('Amplitude (V)'); grid on;

%% [mf] Message spectrum
figure; stem(freq, spectrum(message(ts)), 'r', 'filled', 'MarkerSize', 3);
title('Message spectrum'); xlabel('Frequency (Hz)'); ylabel('Amplitude (V)'); xlim([0 top]); grid on;

%% [ct] Carrier
figure; plot(t, carrier(t));
title('Carrier'); xlabel('Time (s)'); ylabel('Amplitude (V)'); grid on;

%% [cf] Carrier spectrum
figure; stem(freq, spectrum(carrier(ts)), 'r', 'filled', 'MarkerSize', 3);
title('Carrier spectrum'); xlabel('Frequency (Hz)'); ylabel('Amplitude (V)'); xlim([0 top]); grid on;

%% [st] Modulated signal
figure; plot(t, modulated(t), 'b', t, envelope(t), 'r--', t, -envelope(t), 'r--');
title('Modulated signal'); xlabel('Time (s)'); ylabel('Amplitude (V)');
legend('Signal', 'Envelope'); grid on;

%% [sf] Modulated spectrum
figure; stem(freq, spectrum(modulated(ts)), 'r', 'filled', 'MarkerSize', 3);
title('Modulated spectrum'); xlabel('Frequency (Hz)'); ylabel('Amplitude (V)'); xlim([0 top]); grid on;
`
};
