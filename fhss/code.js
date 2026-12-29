// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  note: ["The hopping pattern differs from the one on the page, because the random numbers are made in another way."],
  python: String.raw`
import numpy as np
import matplotlib.pyplot as plt

# %% Settings
N = <<ch>>  # number of channels
key = <<key>>  # shared key
other_signal = <<$jam>>  # "none", "band", "sweep" or "random"
width = min(<<width>>, N)  # channels it covers
devices = <<other>>  # other hopping devices
adaptive = <<?adapt>>  # avoid channels where packets were lost
receiver = <<$rx>>  # "same" key, "wrong" key, or "one" fixed channel
first = <<from>>  # first hop shown
hops = 4000

# %% Hop, and see which packets arrive
sender = np.random.default_rng(key)  # sender and receiver get the same numbers from the same key
guess = np.random.default_rng(key + 1000)  # a wrong key gives other numbers
world = np.random.default_rng()
good = list(range(N))
channel = np.zeros(hops, int)
lost = np.zeros(hops, bool)
busy_at = []
for t in range(hops):
    channel[t] = good[int(sender.random() * len(good))]
    if other_signal == "band":
        busy = set(range(round((N - width) * 0.6), round((N - width) * 0.6) + width))
    elif other_signal == "sweep":
        busy = {(t // 2 + k) % N for k in range(width)}
    elif other_signal == "random":
        busy = set(world.choice(N, width, replace=False).tolist())
    else:
        busy = set()
    busy |= set(world.integers(0, N, devices).tolist())
    if receiver == "same":
        heard = channel[t]
    elif receiver == "wrong":
        heard = good[int(guess.random() * len(good))]
    else:
        heard = N // 2
    clash = channel[t] in busy
    lost[t] = clash or heard != channel[t]
    if first <= t < first + 100:
        busy_at += [(t, b) for b in busy]
    if adaptive and clash and len(good) > max(4, np.ceil(N / 4)):
        good.remove(channel[t])
print(f"Packets received: {100 - 100 * lost.mean():.1f}%, channels still in use: {len(good)} of {N}")

# %% [map] Channel used at each hop
t = np.arange(first, min(first + 100, hops))
ok = ~lost[t]
plt.figure(figsize=(10, 5))
if busy_at:
    plt.plot(*zip(*busy_at), "s", color="lightgray", markersize=4, label="Busy with other signals")
plt.plot(t[ok], channel[t][ok], "o", markersize=4, label="Packet received")
plt.plot(t[~ok], channel[t][~ok], "ro", markersize=4, label="Packet lost")
plt.title("Channel used at each hop")
plt.xlabel("Hop number")
plt.ylabel("Channel")
plt.legend(loc="upper right")
plt.grid(True)

# %% [loss] Packets lost as time goes on
free = (1 - (0 if other_signal == "none" else width / N)) * (1 - 1 / N) ** devices
if receiver != "same":
    free /= N
plt.figure()
plt.plot(np.arange(50, hops, 100), 100 * lost.reshape(-1, 100).mean(axis=1), "r", label="Lost, per 100 hops")
plt.axhline(100 * (1 - free), color="gray", linestyle="--", label="Expected without avoiding channels")
plt.title("Packets lost as time goes on")
plt.xlabel("Hop number")
plt.ylabel("Packets lost (%)")
plt.ylim(bottom=0)
plt.legend()
plt.grid(True)

# %% [use] How often each channel is used
plt.figure()
plt.bar(range(N), np.bincount(channel, minlength=N), width=0.5, label="Sent")
plt.bar(range(N), np.bincount(channel[lost], minlength=N), width=0.5, color="tab:red", label="Lost")
plt.title("How often each channel is used")
plt.xlabel("Channel")
plt.ylabel("Packets")
plt.legend()

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
N = <<ch>>;               % number of channels
key = <<key>>;            % shared key
other_signal = <<$jam>>;  % 'none', 'band', 'sweep' or 'random'
width = min(<<width>>, N);   % channels it covers
devices = <<other>>;      % other hopping devices
adaptive = <<?adapt>>;    % avoid channels where packets were lost
receiver = <<$rx>>;       % 'same' key, 'wrong' key, or 'one' fixed channel
first = <<from>>;         % first hop shown
hops = 4000;

%% Hop, and see which packets arrive
rand('twister', key); sender = rand(1, hops);         % the same key gives the same numbers
rand('twister', key + 1000); guess = rand(1, hops);   % a wrong key gives other numbers
good = 0:N-1;
channel = zeros(1, hops); lost = false(1, hops); busy_x = []; busy_y = [];
for t = 0:hops-1
    channel(t+1) = good(floor(sender(t+1)*numel(good)) + 1);
    switch other_signal
        case 'band',   busy = round((N - width)*0.6) + (0:width-1);
        case 'sweep',  busy = mod(floor(t/2) + (0:width-1), N);
        case 'random', busy = randperm(N) - 1; busy = busy(1:width);
        otherwise,     busy = [];
    end
    busy = [busy, floor(rand(1, devices)*N)];
    switch receiver
        case 'same',  heard = channel(t+1);
        case 'wrong', heard = good(floor(guess(t+1)*numel(good)) + 1);
        otherwise,    heard = floor(N/2);
    end
    clash = any(busy == channel(t+1));
    lost(t+1) = clash || heard ~= channel(t+1);
    if t >= first && t < first + 100
        busy_x = [busy_x, t*ones(size(busy))]; busy_y = [busy_y, busy];
    end
    if adaptive && clash && numel(good) > max(4, ceil(N/4)), good(good == channel(t+1)) = []; end
end
fprintf('Packets received: %.1f%%, channels still in use: %d of %d\n', 100 - 100*mean(lost), numel(good), N);

%% [map] Channel used at each hop
t = first : min(first + 99, hops - 1);
ok = t(~lost(t+1)); bad = t(lost(t+1));
figure; plot(busy_x, busy_y, 's', 'Color', [0.8 0.8 0.8], 'MarkerSize', 4); hold on;
plot(ok, channel(ok+1), 'bo', 'MarkerFaceColor', 'b', 'MarkerSize', 4);
plot(bad, channel(bad+1), 'ro', 'MarkerFaceColor', 'r', 'MarkerSize', 4);
title('Channel used at each hop'); xlabel('Hop number'); ylabel('Channel'); ylim([-1 N]); grid on;

%% [loss] Packets lost as time goes on
if strcmp(other_signal, 'none'), covered = 0; else, covered = width/N; end
free = (1 - covered) * (1 - 1/N)^devices;
if ~strcmp(receiver, 'same'), free = free/N; end
figure; plot(50:100:hops, 100*mean(reshape(double(lost), 100, []), 1), 'r', [0 hops], 100*(1 - free)*[1 1], 'k--');
title('Packets lost as time goes on'); xlabel('Hop number'); ylabel('Packets lost (%)');
legend('Lost, per 100 hops', 'Expected without avoiding channels'); grid on;

%% [use] How often each channel is used
used = zeros(1, N); missing = zeros(1, N);
for c = 0:N-1, used(c+1) = sum(channel == c); missing(c+1) = sum(channel == c & lost); end
figure; stem(0:N-1, used, 'b', 'filled', 'MarkerSize', 3); hold on; stem(0:N-1, missing, 'r', 'filled', 'MarkerSize', 3);
title('How often each channel is used'); xlabel('Channel'); ylabel('Packets'); legend('Sent', 'Lost'); grid on;
`
};
