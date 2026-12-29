// Python and MATLAB programs for the Code panel. See assets/code.js for the << >> marks.
window.CODE = {
  vars: function (language, graph) {
    var all = ["unrz", "nrzl", "nrzi", "rz", "ami", "pseudo", "manch", "dman", "mlt3", "b8zs", "hdb3"], q = language === "python" ? '"' : "'";
    var list = all.filter(function (c) { return graph ? graph.slice(0, -1) === c : document.getElementById(c).checked; });
    return { bits: q + (document.getElementById("bits").value.replace(/[^01]/g, "") || "0") + q, codes: list.map(function (c) { return q + c + q; }).join(", ") };
  },
  python: String.raw`
import numpy as np
import matplotlib.pyplot as plt

# %% Settings
bits = [int(b) for b in <<=bits>>]
rate = <<rate>>  # bit rate (kbps), so times are in ms and frequencies in kHz
codes = [<<=codes>>]
# also: unrz, nrzl, nrzi, rz, ami, pseudo, manch, dman, mlt3, b8zs, hdb3
use_random = <<?data:random>>  # spectrum of long random data, otherwise of the bits above
top = <<span>>  # highest frequency shown, in bit rates


# %% The line codes, as two levels for each bit: first half and second half
def encode(code, bits):
    out = []
    state, last, pulses, step, i = -1, -1, 0, 0, 0
    while i < len(bits):
        b = bits[i]
        if code == "unrz":
            out += [b, b]
        elif code == "nrzl":
            out += [2 * b - 1] * 2
        elif code == "nrzi":  # a change means 1
            state = -state if b else state
            out += [state] * 2
        elif code == "rz":
            out += [2 * b - 1, 0]
        elif code == "manch":  # IEEE 802.3: 1 goes up in the middle
            out += [-1, 1] if b else [1, -1]
        elif code == "dman":  # a change at the start means 0
            state = state if b else -state
            out += [state, -state]
            state = -state
        elif code == "mlt3":
            step += b
            out += [[0, 1, 0, -1][step % 4]] * 2
        elif code == "b8zs" and bits[i : i + 8] == [0] * 8:
            for v in [0, 0, 0, last, -last, 0, -last, last]:
                out += [v, v]
            i += 7
        elif code == "hdb3" and bits[i : i + 4] == [0] * 4:
            group = [0, 0, 0, last] if pulses % 2 else [-last, 0, 0, -last]
            for v in group:
                out += [v, v]
            last, pulses = group[3], 0
            i += 3
        else:  # ami, pseudoternary, and the normal bits of b8zs and hdb3
            one = 0 if code == "pseudo" else 1
            if b == one:
                last = -last
                pulses += 1
                out += [last, last]
            else:
                out += [0, 0]
        i += 1
    return np.array(out, float)


# %% Spectrum: power density relative to polar NRZ at 0 Hz
samples = 16  # samples per bit


def density(code):
    if use_random:
        rng = np.random.default_rng(7)
        x = np.repeat(encode(code, rng.integers(0, 2, 16384).tolist()), samples // 2)
        size = 64 * samples  # average the spectra of many pieces
        window = 0.5 - 0.5 * np.cos(2 * np.pi * np.arange(size) / size)
        pieces = [x[a : a + size] * window for a in range(0, len(x) - size + 1, size // 2)]
        P = np.mean(np.abs(np.fft.rfft(pieces, axis=1)) ** 2, axis=0) / np.sum(window**2) / samples
    else:
        x = np.repeat(encode(code, bits), samples // 2)
        size = 65536
        P = np.abs(np.fft.rfft(x, size)) ** 2 / (len(x) * samples)
    return np.arange(len(P)) * samples / size * rate, P


# %% Draw the graphs
names = {
    "unrz": "Unipolar NRZ", "nrzl": "Polar NRZ-L", "nrzi": "NRZI", "rz": "Polar RZ", "ami": "Bipolar AMI",
    "pseudo": "Pseudoternary", "manch": "Manchester", "dman": "Differential Manchester", "mlt3": "MLT-3",
    "b8zs": "B8ZS", "hdb3": "HDB3",
}
for code in codes:
    levels = encode(code, bits)
    plt.figure()
    plt.stairs(levels, np.arange(len(levels) + 1) / 2 / rate, baseline=None, linewidth=2, zorder=3)
    for i, b in enumerate(bits):
        plt.text((i + 0.5) / rate, 1.3, str(b), ha="center")
    plt.title(names[code])
    plt.xlabel("Time (ms)")
    plt.ylabel("Voltage (V)")
    plt.ylim(-1.3, 1.6)
    plt.grid(True)

    plt.figure()
    plt.plot(*density(code))
    plt.title(names[code] + " spectrum")
    plt.xlabel("Frequency (kHz)")
    plt.ylabel("Relative power density")
    plt.xlim(0, top * rate)
    plt.grid(True)

# %% Show the graphs
plt.show()
`,

  matlab: String.raw`
%% Settings
bits = <<=bits>> - '0';
rate = <<rate>>;          % bit rate (kbps), so times are in ms and frequencies in kHz
codes = {<<=codes>>};
% also: unrz, nrzl, nrzi, rz, ami, pseudo, manch, dman, mlt3, b8zs, hdb3
use_random = <<?data:random>>;   % spectrum of long random data, otherwise of the bits above
top = <<span>>;           % highest frequency shown, in bit rates
samples = 16;           % samples per bit

ids = {'unrz', 'nrzl', 'nrzi', 'rz', 'ami', 'pseudo', 'manch', 'dman', 'mlt3', 'b8zs', 'hdb3'};
names = {'Unipolar NRZ', 'Polar NRZ-L', 'NRZI', 'Polar RZ', 'Bipolar AMI', 'Pseudoternary', ...
         'Manchester', 'Differential Manchester', 'MLT-3', 'B8ZS', 'HDB3'};

%% Encode, then draw the wave and its spectrum
for c = 1:numel(codes)
    code = codes{c};
    name = names{strcmp(ids, code)};
    for pass = 1:2      % first the bits above, then the data for the spectrum
        if pass == 1, d = bits; elseif use_random, d = double(rand(1, 16384) < 0.5); else, d = bits; end
        % two levels for each bit: first half and second half
        h = zeros(2, numel(d));
        state = -1; last = -1; pulses = 0; step = 0; i = 1;
        while i <= numel(d)
            b = d(i); skip = 1;
            switch code
                case 'unrz',  h(:,i) = b;
                case 'nrzl',  h(:,i) = 2*b - 1;
                case 'nrzi',  if b, state = -state; end; h(:,i) = state;     % a change means 1
                case 'rz',    h(:,i) = [2*b - 1; 0];
                case 'manch', h(:,i) = (2*b - 1) * [-1; 1];                 % IEEE 802.3: 1 goes up
                case 'dman'                                                 % a change at the start means 0
                    if ~b, state = -state; end
                    h(:,i) = [state; -state]; state = -state;
                case 'mlt3'
                    step = step + b; levels = [0 1 0 -1]; h(:,i) = levels(mod(step, 4) + 1);
                otherwise                                                   % AMI and its relatives
                    if strcmp(code, 'b8zs') && i+7 <= numel(d) && ~any(d(i:i+7))
                        h(:,i:i+7) = [1; 1] * [0 0 0 last -last 0 -last last]; skip = 8;
                    elseif strcmp(code, 'hdb3') && i+3 <= numel(d) && ~any(d(i:i+3))
                        if mod(pulses, 2), group = [0 0 0 last]; else, group = [-last 0 0 -last]; end
                        h(:,i:i+3) = [1; 1] * group; last = group(4); pulses = 0; skip = 4;
                    elseif b == ~strcmp(code, 'pseudo')
                        last = -last; pulses = pulses + 1; h(:,i) = last;
                    end
            end
            i = i + skip;
        end
        if pass == 1, shown = h(:)'; end
    end

    figure;
    edges = (0:numel(shown)) / 2 / rate;
    plot(reshape([edges(1:end-1); edges(2:end)], 1, []), reshape([shown; shown], 1, []), 'LineWidth', 2);
    for i = 1:numel(bits), text((i - 0.5)/rate, 1.35, char(bits(i) + '0'), 'HorizontalAlignment', 'center'); end
    title(name); xlabel('Time (ms)'); ylabel('Voltage (V)'); ylim([-1.3 1.6]); grid on;

    x = reshape(ones(samples/2, 1) * h(:)', 1, []);
    if use_random       % average the spectra of many pieces
        len = 64*samples; window = 0.5 - 0.5*cos(2*pi*(0:len-1)/len); P = zeros(1, len); pieces = 0;
        for a = 0 : len/2 : numel(x)-len
            P = P + abs(fft(x(a+1:a+len) .* window)).^2; pieces = pieces + 1;
        end
        P = P / pieces / sum(window.^2) / samples;
    else
        len = 65536; P = abs(fft(x, len)).^2 / (numel(x)*samples);
    end
    k = 1 : len/2;
    figure; plot((k-1)*samples/len*rate, P(k));      % polar NRZ is 1 at 0 Hz
    title([name ' spectrum']); xlabel('Frequency (kHz)'); ylabel('Relative power density');
    xlim([0 top*rate]); grid on;
end
`
};
