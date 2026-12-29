// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  note: ["The noise is random, and so are the random codes, so the result differs a little each time."],
  vars: function (language) {
    var q = language === "python" ? '"' : "'", out = {};
    ["b1", "b2", "b3", "b4"].forEach(function (id) { out[id] = q + (document.getElementById(id).value.replace(/[^01]/g, "") || "1") + q; });
    return out;
  },
  python: String.raw`
import numpy as np
import matplotlib.pyplot as plt

# %% Settings
users = [  # sending?, bits, amplitude (V)
    (<<?on1>>, <<=b1>>, <<a1>>),
    (<<?on2>>, <<=b2>>, <<a2>>),
    (<<?on3>>, <<=b3>>, <<a3>>),
    (<<?on4>>, <<=b4>>, <<a4>>),
]
L = <<len>>  # chips per bit
walsh = <<?code:walsh>>  # otherwise random codes
late = <<late>>  # the other users arrive late by this many chips
listen = <<rx>>  # user to receive: 0 is the first
sigma = <<noise>>  # noise (V)

# %% The codes: rows of +1 and -1
rng = np.random.default_rng()
if walsh:
    H = np.array([[1]])
    while len(H) < L:
        H = np.block([[H, H], [H, -H]])  # Hadamard matrix
    codes = H[[1, 2, 4, 7]]
else:
    codes = rng.choice([-1, 1], (4, L))

# %% Transmit: each bit times the code, and all users add up
count = max(len(bits) for sending, bits, A in users if sending) if any(u[0] for u in users) else 1
signals = np.zeros((4, count * L))
for k, (sending, bits, A) in enumerate(users):
    if sending:
        b = np.array([1 if bits[i % len(bits)] == "1" else -1 for i in range(count)])
        signals[k] = A * np.kron(b, codes[k])
        if k != listen:
            signals[k] = np.roll(signals[k], late)
air = signals.sum(axis=0) + sigma * rng.standard_normal(count * L)

# %% Receive: multiply by the code and average over each bit
code = np.tile(codes[listen], count)
product = air * code
average = product.reshape(count, L).mean(axis=1)
print("Bits read:", "".join("1" if a > 0 else "0" for a in average))
share = np.sqrt(np.mean((signals * code).reshape(4, count, L).mean(axis=2) ** 2, axis=1))
time = np.arange(count * L + 1) / L  # in bits

# %% [users] What each user sends
plt.figure()
for k in range(4):
    plt.stairs(3 - k + 0.33 * np.sign(signals[k]), time, baseline=None, linewidth=1.5, zorder=3)
plt.yticks([3, 2, 1, 0], ["User 1", "User 2", "User 3", "User 4"])
plt.title("What each user sends")
plt.xlabel("Time (bits)")
plt.grid(True)

# %% [sum] Everything on the air
plt.figure()
plt.stairs(air, time, baseline=None, linewidth=1.5, zorder=3)
plt.ylim(-1.15 * np.max(np.abs(air)), 1.15 * np.max(np.abs(air)))
plt.title("Everything on the air")
plt.xlabel("Time (bits)")
plt.ylabel("Amplitude (V)")
plt.grid(True)

# %% [out] After multiplying by the receiver's code
plt.figure()
plt.stairs(product, time, baseline=None, color="silver", zorder=3, label="Product")
plt.stairs(average, np.arange(count + 1), baseline=None, linewidth=3, zorder=3, label="Average over each bit")
plt.ylim(-1.15 * np.max(np.abs(product)), 1.15 * np.max(np.abs(product)))
plt.title("After multiplying by the receiver's code")
plt.xlabel("Time (bits)")
plt.ylabel("Amplitude (V)")
plt.legend()
plt.grid(True)

# %% [leak] What each user adds to the bit averages
plt.figure()
plt.bar([1, 2, 3, 4], share, width=0.3, color=["tab:blue" if k == listen else "tab:red" for k in range(4)])
plt.xticks([1, 2, 3, 4], [f"User {k + 1}" + (" (wanted)" if k == listen else "") for k in range(4)])
plt.title("What each user adds to the bit averages")
plt.ylabel("Level (V)")
plt.grid(True, axis="y")

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
sending = [<<#on1>> <<#on2>> <<#on3>> <<#on4>>];
bits = {<<=b1>>, <<=b2>>, <<=b3>>, <<=b4>>};
A = [<<a1>> <<a2>> <<a3>> <<a4>>];         % amplitudes (V)
L = <<len>>;               % chips per bit
walsh = <<?code:walsh>>;   % otherwise random codes
late = <<late>>;           % the other users arrive late by this many chips
wanted = <<rx>> + 1;       % user to receive
sigma = <<noise>>;         % noise (V)

%% The codes: rows of +1 and -1
if walsh
    H = hadamard(L); codes = H([2 3 5 8], :);
else
    codes = 2*(rand(4, L) < 0.5) - 1;
end

%% Transmit: each bit times the code, and all users add up
count = 1;
for k = find(sending), count = max(count, numel(bits{k})); end
signals = zeros(4, count*L);
for k = find(sending)
    b = 2*(bits{k}(mod(0:count-1, numel(bits{k})) + 1) - '0') - 1;
    signals(k, :) = A(k) * kron(b, codes(k, :));
    if k ~= wanted, signals(k, :) = circshift(signals(k, :), [0 late]); end
end
air = sum(signals, 1) + sigma*randn(1, count*L);

%% Receive: multiply by the code and average over each bit
code = repmat(codes(wanted, :), 1, count);
product = air .* code;
average = mean(reshape(product, L, count), 1);
fprintf('Bits read: %s\n', char('0' + (average > 0)));
share = zeros(1, 4);
for k = 1:4, share(k) = sqrt(mean(mean(reshape(signals(k, :) .* code, L, count), 1).^2)); end
x = reshape([0:count*L-1; 1:count*L], 1, []) / L;       % each chip is drawn as a step, time in bits
steps = @(v) reshape([v; v], 1, []);

%% [users] What each user sends
figure; hold on;
for k = 1:4, plot(x, 4 - k + 0.33*sign(steps(signals(k, :)))); end
set(gca, 'YTick', 0:3, 'YTickLabel', {'User 4', 'User 3', 'User 2', 'User 1'});
title('What each user sends'); xlabel('Time (bits)'); ylim([-0.6 3.6]); grid on;

%% [sum] Everything on the air
figure; plot(x, steps(air));
title('Everything on the air'); xlabel('Time (bits)'); ylabel('Amplitude (V)'); grid on;

%% [out] After multiplying by the receiver's code
figure; plot(x, steps(product), 'Color', [0.7 0.7 0.7]); hold on;
plot(reshape([0:count-1; 1:count], 1, []), steps(average), 'b', 'LineWidth', 3);
title('After multiplying by the receiver''s code'); xlabel('Time (bits)'); ylabel('Amplitude (V)');
legend('Product', 'Average over each bit'); grid on;

%% [leak] What each user adds to the bit averages
figure; bar(1:4, share, 0.3); hold on; bar(wanted, share(wanted), 0.3, 'g');
title('What each user adds to the bit averages'); xlabel('User (the wanted user is green)'); ylabel('Level (V)'); grid on;
`
};
