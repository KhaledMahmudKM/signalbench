// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  python: String.raw`
import numpy as np
import matplotlib.pyplot as plt

# %% Settings
A = <<amp>>  # amplitude (V)
f = <<freq>>  # frequency (Hz)
phase = <<phase>>  # phase (degrees)
fs = <<spc>> * f  # sampling rate (samples per second)
seconds = <<dur>>  # length of the signal (s)
shown = seconds * <<tspan>> / 100  # part shown (s)
unit = <<$unit>>  # "power" or "amp"
sides = <<$sides>>  # "one" or "two"

# %% The signal
t = np.arange(0, shown, 1 / (200 * f))  # fine time steps for a smooth curve
s = A * np.sin(2 * np.pi * f * t + np.radians(phase))
ts = np.arange(round(fs * seconds)) / fs  # sampling times
x = A * np.sin(2 * np.pi * f * ts + np.radians(phase))

# %% [time] Time domain
plt.figure()
plt.plot(t, s, label="Signal")
plt.plot(t, A * np.sin(2 * np.pi * f * t), "--", color="gray", label="Zero phase")
plt.plot(ts[ts <= shown], x[ts <= shown], "r.", label="Samples")
plt.title("Time domain")
plt.xlabel("Time (s)")
plt.ylabel("Amplitude (V)")
plt.legend()
plt.grid(True)

# %% [spec] Frequency domain
N = len(x)
X = np.abs(np.fft.fft(x)) / N
if sides == "two":
    freq = np.fft.fftshift(np.fft.fftfreq(N, 1 / fs))
    amp = np.fft.fftshift(X)
    power = amp**2
else:
    freq = np.arange(N // 2 + 1) * fs / N
    double = np.full(len(freq), 2.0)  # add the matching negative frequency
    double[0] = 1  # 0 Hz has none
    if N % 2 == 0:
        double[-1] = 1  # and neither has fs/2
    amp = double * X[: len(freq)]
    power = amp**2 / double  # average power into 1 ohm
plt.figure()
plt.stem(freq, power if unit == "power" else amp, "r", markerfmt="r.", basefmt=" ")
plt.title("Frequency domain")
plt.xlabel("Frequency (Hz)")
plt.ylabel("Power (W)" if unit == "power" else "Amplitude (V)")
plt.xlim(right=fs / 2 * <<span>> / 100)
plt.grid(True)

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
A = <<amp>>;            % amplitude (V)
f = <<freq>>;           % frequency (Hz)
phase = <<phase>>;      % phase (degrees)
fs = <<spc>> * f;       % sampling rate (samples per second)
seconds = <<dur>>;      % length of the signal (s)
shown = seconds * <<tspan>> / 100;   % part shown (s)
unit = <<$unit>>;       % 'power' or 'amp'
sides = <<$sides>>;     % 'one' or 'two'

%% The signal
t = 0 : 1/(200*f) : shown;             % fine time steps for a smooth curve
s = A * sin(2*pi*f*t + phase*pi/180);
ts = (0 : round(fs*seconds)-1) / fs;   % sampling times
x = A * sin(2*pi*f*ts + phase*pi/180);

%% [time] Time domain
figure;
plot(t, s, 'b', t, A*sin(2*pi*f*t), 'k--', ts(ts <= shown), x(ts <= shown), 'r.');
title('Time domain'); xlabel('Time (s)'); ylabel('Amplitude (V)');
legend('Signal', 'Zero phase', 'Samples'); grid on;

%% [spec] Frequency domain
N = numel(x);
X = abs(fft(x)) / N;
if strcmp(sides, 'two')
    freq = (-floor(N/2) : ceil(N/2)-1) * fs / N;
    amp = fftshift(X);
    power = amp.^2;
else
    freq = (0 : floor(N/2)) * fs / N;
    double_it = 2 * ones(size(freq));   % add the matching negative frequency
    double_it(1) = 1;                   % 0 Hz has none
    if mod(N, 2) == 0, double_it(end) = 1; end   % and neither has fs/2
    amp = double_it .* X(1:numel(freq));
    power = amp.^2 ./ double_it;        % average power into 1 ohm
end
figure;
if strcmp(unit, 'power')
    stem(freq, power, 'r', 'filled', 'MarkerSize', 3); ylabel('Power (W)');
else
    stem(freq, amp, 'r', 'filled', 'MarkerSize', 3); ylabel('Amplitude (V)');
end
title('Frequency domain'); xlabel('Frequency (Hz)'); grid on;
top = fs/2 * <<span>>/100;
if strcmp(sides, 'two'), xlim([-top top]); else, xlim([0 top]); end
`
};
