(() => {
  const contractions = {
    "ain't": ['am', 'not'], "aren't": ['are', 'not'], "can't": ['can', 'not'], cannot: ['can', 'not'],
    "won't": ['will', 'not'], "shan't": ['shall', 'not'], "let's": ['let', 'us'], "where's": ['where', 'is'],
  };
  const groups = [
    'am is are was were be been being', 'have has had having', 'do does did done', 'live lives lived living',
    'go goes went gone going', 'lose loses lost losing', 'call calls called calling', 'ring rings rang rung',
    'phone phones phoned phoning', 'cook cooks cooked cooking', 'make makes made making', 'prepare prepares prepared preparing',
    'reply replies replied replying', 'respond responds responded responding', 'answer answers answered answering',
    'leave leaves left leaving', 'meet meets met meeting', 'work works worked working', 'speak speaks spoke spoken speaking',
    'stay stays stayed staying', 'check checks checked checking', 'see sees saw seen seeing',
    'book books booked booking', 'record records recorded recording', 'delay delays delayed delaying',
    'cost costs', 'pay pays paid paying', 'need needs needed', 'catch catches caught catching', 'read reads reading',
  ];
  const forms = new Map(groups.flatMap(group => group.split(' ').map(word => [word, group])));
  const articles = new Set(['a', 'an', 'the']);
  const auxiliaries = new Set(['am', 'is', 'are', 'was', 'were', 'be', 'do', 'does', 'did', 'have', 'has', 'had']);
  const interchangeable = [new Set(['at', 'in', 'on']), new Set(['to', 'for'])];

  function tokenize(text) {
    return Array.from(String(text ?? '').normalize('NFKC').replace(/[’‘]/g, "'").matchAll(/[a-z0-9]+(?:'[a-z]+)*/gi), item => ({
      original: item[0], value: item[0].toLowerCase(), index: item.index,
    }));
  }

  function expand(tokens) {
    return tokens.flatMap((token, index) => {
      const { value } = token;
      const next = tokens[index + 1]?.value;
      const contracted = /^(\w+)'(m|re|ve|ll|d|s)$/.exec(value);
      let parts = Object.hasOwn(contractions, value) ? contractions[value] : null;
      if (!parts && value.endsWith("n't")) parts = [value.slice(0, -3), 'not'];
      if (!parts && contracted) {
        const [, root, suffix] = contracted;
        const verbs = { m: 'am', re: 'are', ve: 'have', ll: 'will', d: /^(seen|been|gone|done|known|taken|left|checked|accepted)$/.test(next) ? 'had' : 'would', s: /^(been|gone|done|taken|left|seen|known|lost|booked)$/.test(next) ? 'has' : 'is' };
        const allowed = ['i','you','he','she','it','we','they','that','there','here','who','what','where','how','when','why','name'];
        if (allowed.includes(root)) parts = [root, verbs[suffix]];
      }
      return (parts ?? [value]).map(part => ({ ...token, value: part }));
    });
  }

  function normalize(text) {
    return expand(tokenize(text)).map(token => token.value).join(' ');
  }

  function alignment(actual, expected) {
    const rows = Array.from({ length: actual.length + 1 }, () => []);
    rows[0][0] = { cost: 0, issues: [], missing: [], hard: false };
    function offer(i, j, previous, cost, issue, missing, hard = false) {
      if (!previous || (rows[i][j]?.cost ?? Infinity) <= previous.cost + cost) return;
      rows[i][j] = { cost: previous.cost + cost, hard: previous.hard || hard,
        issues: issue === undefined ? previous.issues : [...previous.issues, issue],
        missing: missing ? [...previous.missing, missing] : previous.missing };
    }

    for (let i = 0; i <= actual.length; i++) {
      for (let j = 0; j <= expected.length; j++) {
        const a = actual[i - 1];
        const b = expected[j - 1];
        if (a && b) {
          if (a.value === b.value) offer(i, j, rows[i - 1][j - 1], 0);
          else {
            const sameForm = forms.has(a.value) && forms.get(a.value) === forms.get(b.value);
            const soft = sameForm || (articles.has(a.value) && articles.has(b.value)) || interchangeable.some(group => group.has(a.value) && group.has(b.value));
            offer(i, j, rows[i - 1][j - 1], soft ? 1 : 8, a.index, undefined, !soft);
          }
        }
        if (a) {
          const optional = articles.has(a.value);
          offer(i, j, rows[i - 1][j], optional ? 1 : 8, a.index, undefined, !optional);
        }
        if (b) {
          const optional = j > 1 && (articles.has(b.value) || auxiliaries.has(b.value));
          offer(i, j, rows[i][j - 1], optional ? 1 : 8, undefined, b.value, !optional);
        }
      }
    }
    return rows[actual.length][expected.length];
  }

  function assess(input, accepted) {
    const original = tokenize(input);
    const actual = expand(original);
    const evaluated = accepted.map(example => {
      const expected = expand(tokenize(example));
      return { example, expected, ...alignment(actual, expected) };
    }).sort((a, b) => a.cost - b.cost)[0];
    if (!evaluated || !actual.length) return { correct: false, issues: [], missing: [], example: accepted[0] };
    const { example, issues, missing, hard, cost, expected } = evaluated;
    const lexicalLength = expected.filter(token => !articles.has(token.value) && !auxiliaries.has(token.value)).length;
    const correct = cost === 0 || (!hard && lexicalLength >= 2 && cost <= (expected.length >= 7 ? 2 : 1));
    return { correct, issues: [...new Set(issues)], missing, example, exact: cost === 0 };
  }

  globalThis.BloomWriting = { assess, normalize, tokenize };
})();
