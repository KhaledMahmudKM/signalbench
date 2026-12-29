// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  vars: function (language) {
    var q = language === "python" ? '"' : "'", msg = document.getElementById("msg").value.replace(/[^01]/g, "") || "0", id = SB.ui.radio("method"), poly = { crc3: "1011", crc4: "10011", crc8: "100000111", crc16: "10001000000100001" }[document.getElementById("poly").value];
    var size = { parity: msg.length + 1, sum: 8 * Math.ceil(msg.length / 8) + 8, crc: msg.length + poly.length - 1, hamming: 7 * Math.ceil(msg.length / 4) }[id];
    return { msg: q + msg + q, poly: q + poly + q, flips: document.getElementById("flip").value.split(".").filter(function (v) { return /^\d+$/.test(v) && +v < size; }).join(", ") };
  },
  python: String.raw`
import numpy as np
import matplotlib.pyplot as plt

# %% Settings
method = <<$method>>  # "parity", "sum", "crc" or "hamming"
message = [int(b) for b in <<=msg>>]
poly = [int(b) for b in <<=poly>>]  # CRC generator polynomial, used when method is "crc"
flips = [<<=flips>>]  # positions of the damaged bits, where 0 is the first
attacker = <<?attack>>  # an attacker changes the message and updates the check bits

unit = {"sum": 8, "hamming": 4}.get(method, 1)  # some methods work on groups of bits
message = np.array(message + [0] * (-len(message) % unit))
m = len(message)

# %% The method: H has one column for each bit of the frame
if method == "crc":
    r = len(poly) - 1
    n = m + r
    H = np.zeros((r, n), int)
    rest = np.zeros(r, int)
    rest[-1] = 1  # remainder of 1, x, x^2, ... divided by the polynomial
    for i in reversed(range(n)):
        H[:, i] = rest
        carry = rest[0]
        rest = np.append(rest[1:], 0) ^ (carry * np.array(poly[1:]))
elif method == "hamming":
    block = np.array([[1, 0, 1, 0, 1, 0, 1], [0, 1, 1, 0, 0, 1, 1], [0, 0, 0, 1, 1, 1, 1]])
    r, n = 3 * m // 4, 7 * m // 4
elif method == "parity":
    r, n = 1, m + 1
    H = np.ones((1, n), int)
else:
    r, n = 8, m + 8
    weights = 2 ** (7 - np.arange(n) % 8)  # value of each bit in its 8-bit word
if method == "hamming":
    is_message = np.tile([False, False, True, False, True, True, True], m // 4)
else:
    is_message = np.arange(n) < m


def encode(d):
    if method == "sum":  # add the words; a carry out is added back at the right
        total = np.sum(d * weights[:m])
        total = (total - 1) % 255 + 1 if total else 0
        check = [(255 - total) >> i & 1 for i in range(7, -1, -1)]
        return np.append(d, check)
    if method == "hamming":
        d1, d2, d3, d4 = d.reshape(-1, 4).T
        return np.array([d1 ^ d2 ^ d4, d1 ^ d3 ^ d4, d1, d2 ^ d3 ^ d4, d2, d3, d4]).T.ravel()
    return np.append(d, H[:, :m] @ d % 2)


def receive(frames):
    """For each row: does the receiver accept it, and what does it read?"""
    if method == "sum":
        return (frames @ weights) % 255 == 0, frames
    if method == "hamming":  # the three checks give the position of the error
        blocks = frames.reshape(-1, 7).copy()
        position = (blocks @ block.T % 2) @ [1, 2, 4]
        hit = np.nonzero(position)[0]
        blocks[hit, position[hit] - 1] ^= 1
        return np.ones(len(frames), bool), blocks.reshape(frames.shape)
    return ~np.any(frames @ H.T % 2, axis=1), frames


# %% Send one frame
sent = encode(message)
got = sent.copy()
got[flips] ^= 1
if attacker:
    got = encode(got[is_message])
accepted, result = receive(got[None, :])
print("Sent:    ", "".join(map(str, sent)))
print("Received:", "".join(map(str, got)))
print("Receiver:", "accepts the frame" if accepted[0] else "finds an error")
print("Message: ", "correct" if np.array_equal(result[0][is_message], message) else "wrong")

# %% Try many random errors
rng = np.random.default_rng()
tries = 20000
counts = np.arange(1, min(8, n) + 1)
missed = []
for k in counts:
    where = np.argsort(rng.random((tries, n)), axis=1)[:, :k]  # k different positions in each row
    frames = np.tile(sent, (tries, 1))
    np.put_along_axis(frames, where, 1 - np.take_along_axis(frames, where, axis=1), axis=1)
    accepted, result = receive(frames)
    missed.append(np.mean(accepted & np.any(result[:, is_message] != message, axis=1)))
missed = np.array(missed)

# %% [miss] Damaged frames that slip through
plt.figure()
seen = missed > 0
plt.semilogy(counts[seen], missed[seen], "ro")
for k, v in zip(counts, missed):
    plt.annotate(f"{100 * v:.2g}%", (k, max(v, 1e-5)), xytext=(0, 7), textcoords="offset points", ha="center")
plt.title("Damaged frames that slip through")
plt.xlabel("Number of flipped bits")
plt.ylabel("Share of all cases")
plt.axis([0.4, 8.6, 1e-5, 3])
plt.grid(True)

# %% [rate] Frames against channel quality
p = np.logspace(-5, -1, 81)  # bit error rate of the channel
if method == "hamming":  # a block survives with no error or one error
    result = 1 - ((1 - p) ** 7 + 7 * p * (1 - p) ** 6) ** (n / 7)
else:  # chance of k errors, times the share of those that slip through
    result = np.zeros(len(p))
    chance = (1 - p) ** n
    for k in range(1, n + 1):
        chance = chance * (n - k + 1) / k * p / (1 - p)
        rest = (k % 2 == 0) if method == "parity" else 2.0**-r
        result += chance * (missed[k - 1] if k <= 8 else rest)
plt.figure()
plt.loglog(p, 1 - (1 - p) ** m, color="gray", label="Message damaged, without any code")
plt.loglog(p, result, label="Still wrong after repair" if method == "hamming" else "Damaged and not noticed")
plt.title("Frames against channel quality")
plt.xlabel("Bit error rate of the channel")
plt.ylabel("Share of frames")
plt.ylim(1e-12, 1)
plt.legend()
plt.grid(True)

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
method = <<$method>>;         % 'parity', 'sum', 'crc' or 'hamming'
message = <<=msg>> - '0';
poly = <<=poly>> - '0';       % CRC generator polynomial, used when method is 'crc'
flips = [<<=flips>>];          % positions of the damaged bits, where 0 is the first
attacker = <<?attack>>;       % an attacker changes the message and updates the check bits

switch method, case 'sum', unit = 8; case 'hamming', unit = 4; otherwise, unit = 1; end
message = [message, zeros(1, mod(-numel(message), unit))];   % some methods work on groups of bits
m = numel(message);

%% The method: H has one column for each bit of the frame
switch method
    case 'crc'
        r = numel(poly) - 1; n = m + r; H = zeros(r, n);
        rest = zeros(r, 1); rest(end) = 1;      % remainder of 1, x, x^2, ... divided by the polynomial
        for i = n:-1:1
            H(:, i) = rest;
            rest = mod([rest(2:end); 0] + rest(1)*poly(2:end)', 2);
        end
        encode = @(d) [d, mod(d * H(:, 1:m)', 2)];
        accepts = @(frames) ~any(mod(frames * H', 2), 2);
    case 'parity'
        r = 1; n = m + 1;
        encode = @(d) [d, mod(sum(d), 2)];
        accepts = @(frames) mod(sum(frames, 2), 2) == 0;
    case 'sum'      % add 8-bit words; a carry out is added back at the right
        r = 8; n = m + 8; weights = 2.^(7 - mod(0:n-1, 8));
        total = @(d) (sum(d .* weights(1:m)) > 0) * (mod(sum(d .* weights(1:m)) - 1, 255) + 1);
        encode = @(d) [d, dec2bin(255 - total(d), 8) - '0'];
        accepts = @(frames) mod(frames * weights', 255) == 0;
    case 'hamming'
        r = 3*m/4; n = 7*m/4;
        G = [1 1 1 0 0 0 0; 1 0 0 1 1 0 0; 0 1 0 1 0 1 0; 1 1 0 1 0 0 1];    % one row for each message bit
        H = [1 0 1 0 1 0 1; 0 1 1 0 0 1 1; 0 0 0 1 1 1 1];                  % three checks
        encode = @(d) reshape(mod(reshape(d, 4, [])' * G, 2)', 1, []);
        accepts = @(frames) true(size(frames, 1), 1);
end
is_message = (1:n) <= m;
if strcmp(method, 'hamming'), is_message = repmat(logical([0 0 1 0 1 1 1]), 1, m/4); end

%% Send one frame, then try many random errors
sent = encode(message);
tries = 20000;
counts = 1:min(8, n);
missed = zeros(size(counts));
for k = [0, counts]
    if k == 0       % the frame with the errors chosen above
        frames = sent; frames(flips + 1) = 1 - frames(flips + 1);
        if attacker, frames = encode(frames(is_message)); end
        got = frames;
    else            % k different positions in each row
        [~, order] = sort(rand(tries, n), 2);
        frames = repmat(sent, tries, 1);
        at = sub2ind([tries n], repmat((1:tries)', 1, k), order(:, 1:k));
        frames(at) = 1 - frames(at);
    end
    ok = accepts(frames);
    if strcmp(method, 'hamming')    % the three checks give the position of the error
        for first = 1:7:n
            position = mod(frames(:, first:first+6) * H', 2) * [1; 2; 4];
            hit = find(position);
            at = sub2ind(size(frames), hit, first - 1 + position(hit));
            frames(at) = 1 - frames(at);
        end
    end
    wrong = any(frames(:, is_message) ~= repmat(message, size(frames, 1), 1), 2);
    if k == 0
        fprintf('Sent:     %s\nReceived: %s\n', char(sent + '0'), char(got + '0'));
        if ok, disp('Receiver: accepts the frame'); else, disp('Receiver: finds an error'); end
        if wrong, disp('Message:  wrong'); else, disp('Message:  correct'); end
    else
        missed(k) = mean(ok & wrong);
    end
end

%% [miss] Damaged frames that slip through
seen = missed > 0;
figure; semilogy(counts(seen), missed(seen), 'ro', 'MarkerFaceColor', 'r');
for k = counts, text(k, max(missed(k), 1e-5)*2, sprintf('%.2g%%', 100*missed(k)), 'HorizontalAlignment', 'center'); end
title('Damaged frames that slip through'); xlabel('Number of flipped bits'); ylabel('Share of all cases');
axis([0.4 8.6 1e-5 3]); grid on;

%% [rate] Frames against channel quality
p = logspace(-5, -1, 81);       % bit error rate of the channel
if strcmp(method, 'hamming')    % a block survives with no error or one error
    result = 1 - ((1-p).^7 + 7*p.*(1-p).^6).^(n/7); name = 'Still wrong after repair';
else                            % chance of k errors, times the share of those that slip through
    result = zeros(size(p)); chance = (1-p).^n; name = 'Damaged and not noticed';
    for k = 1:n
        chance = chance * (n-k+1)/k .* p ./ (1-p);
        if k <= 8, part = missed(k); elseif strcmp(method, 'parity'), part = mod(k, 2) == 0; else, part = 2^-r; end
        result = result + chance*part;
    end
end
figure; loglog(p, 1 - (1-p).^m, 'k', p, result, 'b');
title('Frames against channel quality'); xlabel('Bit error rate of the channel'); ylabel('Share of frames');
legend('Message damaged, without any code', name); ylim([1e-12 1]); grid on;
`
};
