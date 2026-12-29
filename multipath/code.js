// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  python: String.raw`
import numpy as np
import matplotlib.pyplot as plt

# %% Settings
f = <<freq>>  # frequency (Hz)
paths = [  # used?, amplitude (V), delay (degrees)
    [<<?on1>>, <<a1>>, 0],  # s1, the direct path (line of sight)
    [<<?on2>>, <<a2>>, <<p2>>],  # s2
    [<<?on3>>, <<a3>>, <<p3>>],  # s3
]
fs = <<fs>>  # sampling rate (samples per second)
seconds = <<dur>>  # length of the signal (s)
unit = <<$unit>>  # "power" or "amp"


# %% The paths
def path(k, t):
    used, A, delay = paths[k]
    return used * A * np.sin(2 * np.pi * f * t - np.radians(delay))


def combined_amplitude(paths):
    """All paths have the same frequency, so they add as arrows (phasors)."""
    return abs(sum(used * A * np.exp(-1j * np.radians(delay)) for used, A, delay in paths))


print(f"Combined amplitude: {combined_amplitude(paths):.3f} V")

# %% [time] Paths and combined signal
t = np.linspace(0, seconds, int(max(800, seconds * f * 40)) + 1)
plt.figure()
plt.plot(t, path(0, t) + path(1, t) + path(2, t), linewidth=3, label="Combined")
for k in range(3):
    if paths[k][0]:
        plt.plot(t, path(k, t), linewidth=1, label="s1 (LOS)" if k == 0 else f"s{k + 1}")
plt.title("Paths and combined signal")
plt.xlabel("Time (s)")
plt.ylabel("Amplitude (V)")
plt.legend()
plt.grid(True)

# %% [fade] Combined amplitude against delay
moving = 1 if paths[1][0] else 2  # change the delay of s2, or of s3 if s2 is off
delays = np.arange(0, 361, 3)
result = []
for d in delays:
    changed = [list(p) for p in paths]
    changed[moving][2] = d
    result.append(combined_amplitude(changed))
plt.figure()
plt.plot(delays, result, label=f"Changing the delay of s{moving + 1}")
plt.plot(paths[moving][2], combined_amplitude(paths), "o", label="Now")
plt.title("Combined amplitude against delay")
plt.xlabel("Delay (degrees)")
plt.ylabel("Amplitude (V)")
plt.ylim(bottom=0)
plt.legend()
plt.grid(True)

# %% [spec] Combined signal, frequency domain
ts = np.arange(round(fs * seconds)) / fs
x = path(0, ts) + path(1, ts) + path(2, ts)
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
f = <<freq>>;             % frequency (Hz)
% used?  amplitude (V)  delay (degrees)
paths = [<<#on1>>  <<a1>>  0            % s1, the direct path (line of sight)
         <<#on2>>  <<a2>>  <<p2>>        % s2
         <<#on3>>  <<a3>>  <<p3>>];      % s3
fs = <<fs>>;              % sampling rate (samples per second)
seconds = <<dur>>;        % length of the signal (s)
unit = <<$unit>>;         % 'power' or 'amp'

%% The paths
path_signal = @(k, t) paths(k,1) * paths(k,2) * sin(2*pi*f*t - paths(k,3)*pi/180);
total = @(t) path_signal(1, t) + path_signal(2, t) + path_signal(3, t);
% all paths have the same frequency, so they add as arrows (phasors)
combined = @(p) abs(sum(p(:,1) .* p(:,2) .* exp(-1i*p(:,3)*pi/180)));
fprintf('Combined amplitude: %.3f V\n', combined(paths));

%% [time] Paths and combined signal
t = linspace(0, seconds, floor(max(800, seconds*f*40)) + 1);
figure; plot(t, total(t), 'LineWidth', 3); hold on; names = {'Combined'};
for k = find(paths(:,1))'
    plot(t, path_signal(k, t)); names{end+1} = sprintf('s%d', k);
end
title('Paths and combined signal'); xlabel('Time (s)'); ylabel('Amplitude (V)');
legend(names); grid on;

%% [fade] Combined amplitude against delay
if paths(2,1), moving = 2; else, moving = 3; end   % change the delay of s2, or of s3 if s2 is off
delays = 0:3:360;
result = zeros(size(delays));
for i = 1:numel(delays)
    changed = paths; changed(moving,3) = delays(i);
    result(i) = combined(changed);
end
figure; plot(delays, result, 'b', paths(moving,3), combined(paths), 'ro');
title('Combined amplitude against delay'); xlabel('Delay (degrees)'); ylabel('Amplitude (V)');
legend(sprintf('Changing the delay of s%d', moving), 'Now'); grid on;

%% [spec] Combined signal, frequency domain
x = total((0 : round(fs*seconds)-1) / fs);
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
