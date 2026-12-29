// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  python: String.raw`
import numpy as np
import matplotlib.pyplot as plt

# %% Settings
waves = [  # used?, amplitude (V), frequency (Hz), phase (degrees)
    (<<?on1>>, <<a1>>, <<f1>>, <<p1>>),
    (<<?on2>>, <<a2>>, <<f2>>, <<p2>>),
    (<<?on3>>, <<a3>>, <<f3>>, <<p3>>),
    (<<?on4>>, <<a4>>, <<f4>>, <<p4>>),
    (<<?on5>>, <<a5>>, <<f5>>, <<p5>>),
]
fs = <<fs>>  # sampling rate (samples per second)
seconds = <<dur>>  # length of the signal (s)
unit = <<$unit>>  # "power" or "amp"


# %% The signal
def wave(A, f, phase, t):
    return A * np.sin(2 * np.pi * f * t + np.radians(phase))


def total(t):
    return sum((wave(A, f, p, t) for used, A, f, p in waves if used), np.zeros(len(t)))


t = np.linspace(0, seconds, 8001)  # fine time steps for a smooth curve
ts = np.arange(max(2, round(fs * seconds))) / fs  # sampling times
x = total(ts)

# %% [parts] Component signals
plt.figure()
for i, (used, A, f, p) in enumerate(waves, 1):
    if used:
        plt.plot(t, wave(A, f, p, t), label=f"S{i}")
plt.title("Component signals")
plt.xlabel("Time (s)")
plt.ylabel("Amplitude (V)")
plt.legend()
plt.grid(True)

# %% [time] Combined signal, time domain
plt.figure()
plt.plot(t, total(t), label="Signal")
plt.plot(ts, x, "r.", label="Samples")
plt.title("Combined signal, time domain")
plt.xlabel("Time (s)")
plt.ylabel("Amplitude (V)")
plt.legend()
plt.grid(True)

# %% [freq] Combined signal, frequency domain
N = len(x)
freq = np.arange(N // 2 + 1) * fs / N
double = np.full(len(freq), 2.0)  # add the matching negative frequency
double[0] = 1  # 0 Hz has none
if N % 2 == 0:
    double[-1] = 1  # and neither has fs/2
amp = double * np.abs(np.fft.rfft(x)) / N
power = amp**2 / double  # average power into 1 ohm
plt.figure()
plt.stem(freq, power if unit == "power" else amp, "r", markerfmt="r.", basefmt=" ")
plt.title("Combined signal, frequency domain")
plt.xlabel("Frequency (Hz)")
plt.ylabel("Power (W)" if unit == "power" else "Amplitude (V)")
plt.xlim(0, fs / 2 * <<span>> / 100)
plt.grid(True)

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
% used?  amplitude (V)  frequency (Hz)  phase (degrees)
waves = [<<#on1>>  <<a1>>  <<f1>>  <<p1>>
         <<#on2>>  <<a2>>  <<f2>>  <<p2>>
         <<#on3>>  <<a3>>  <<f3>>  <<p3>>
         <<#on4>>  <<a4>>  <<f4>>  <<p4>>
         <<#on5>>  <<a5>>  <<f5>>  <<p5>>];
fs = <<fs>>;            % sampling rate (samples per second)
seconds = <<dur>>;      % length of the signal (s)
unit = <<$unit>>;       % 'power' or 'amp'

%% The signal
wave = @(k, t) waves(k,2) * sin(2*pi*waves(k,3)*t + waves(k,4)*pi/180);
used = find(waves(:,1))';
t = linspace(0, seconds, 8001);              % fine time steps for a smooth curve
ts = (0 : max(2, round(fs*seconds))-1) / fs; % sampling times
s = zeros(size(t)); x = zeros(size(ts));
for k = used
    s = s + wave(k, t); x = x + wave(k, ts);
end

%% [parts] Component signals
figure; hold on; names = {};
for k = used
    plot(t, wave(k, t)); names{end+1} = sprintf('S%d', k);
end
if ~isempty(names), legend(names); end
title('Component signals'); xlabel('Time (s)'); ylabel('Amplitude (V)'); grid on;

%% [time] Combined signal, time domain
figure;
plot(t, s, 'b', ts, x, 'r.');
title('Combined signal, time domain'); xlabel('Time (s)'); ylabel('Amplitude (V)');
legend('Signal', 'Samples'); grid on;

%% [freq] Combined signal, frequency domain
N = numel(x);
freq = (0 : floor(N/2)) * fs / N;
double_it = 2 * ones(size(freq));   % add the matching negative frequency
double_it(1) = 1;                   % 0 Hz has none
if mod(N, 2) == 0, double_it(end) = 1; end   % and neither has fs/2
X = abs(fft(x)) / N;
amp = double_it .* X(1:numel(freq));
power = amp.^2 ./ double_it;        % average power into 1 ohm
figure;
if strcmp(unit, 'power')
    stem(freq, power, 'r', 'filled', 'MarkerSize', 3); ylabel('Power (W)');
else
    stem(freq, amp, 'r', 'filled', 'MarkerSize', 3); ylabel('Amplitude (V)');
end
title('Combined signal, frequency domain'); xlabel('Frequency (Hz)'); grid on;
xlim([0 fs/2 * <<span>>/100]);
`
};
