/**
 * UI Utilities for Sha1-Hulud Scanner
 * Zero-dependency implementation of colors, spinners, and formatting.
 */

const readline = require('readline');

const COLORS = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  dim: "\x1b[2m",
  underscore: "\x1b[4m",
  blink: "\x1b[5m",
  reverse: "\x1b[7m",
  hidden: "\x1b[8m",

  fg: {
    black: "\x1b[30m",
    red: "\x1b[31m",
    green: "\x1b[32m",
    yellow: "\x1b[33m",
    blue: "\x1b[34m",
    magenta: "\x1b[35m",
    cyan: "\x1b[36m",
    white: "\x1b[37m",
    crimson: "\x1b[38m" // Extended, might not work everywhere
  },
  bg: {
    black: "\x1b[40m",
    red: "\x1b[41m",
    green: "\x1b[42m",
    yellow: "\x1b[43m",
    blue: "\x1b[44m",
    magenta: "\x1b[45m",
    cyan: "\x1b[46m",
    white: "\x1b[47m",
    crimson: "\x1b[48m"
  }
};

const LOGO = `
${COLORS.fg.red}   ██████  ██   ██  █████   ██  ${COLORS.fg.yellow} ██  ${COLORS.fg.red} ██   ██ ██    ██ ██      ██    ██ ██████  
${COLORS.fg.red}  ██       ██   ██ ██   ██ ███  ${COLORS.fg.yellow}████ ${COLORS.fg.red} ██   ██ ██    ██ ██      ██    ██ ██   ██ 
${COLORS.fg.red}  ███████  ███████ ███████  ██  ${COLORS.fg.yellow} ██  ${COLORS.fg.red} ███████ ██    ██ ██      ██    ██ ██   ██ 
${COLORS.fg.red}       ██  ██   ██ ██   ██  ██  ${COLORS.fg.yellow}     ${COLORS.fg.red} ██   ██ ██    ██ ██      ██    ██ ██   ██ 
${COLORS.fg.red}  ██████   ██   ██ ██   ██  ██  ${COLORS.fg.yellow}     ${COLORS.fg.red} ██   ██  ██████  ███████  ██████  ██████  
${COLORS.reset}
             ${COLORS.dim}THE SECOND COMING - MALWARE SCANNER${COLORS.reset}
`;

class Spinner {
  constructor(text = 'Scanning...') {
    this.text = text;
    this.frames = ['⠋', '⠙', '⠹', '⠸', '⠼', '⠴', '⠦', '⠧', '⠇', '⠏'];
    this.interval = null;
    this.frameIndex = 0;
  }

  start(text) {
    if (text) this.text = text;
    this.stop();
    process.stdout.write('\x1B[?25l'); // Hide cursor
    this.interval = setInterval(() => {
      const frame = this.frames[this.frameIndex = (this.frameIndex + 1) % this.frames.length];
      process.stdout.write(`\r${COLORS.fg.cyan}${frame}${COLORS.reset} ${this.text}`);
    }, 80);
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
      process.stdout.write('\r\x1B[K'); // Clear line
      process.stdout.write('\x1B[?25h'); // Show cursor
    }
  }

  succeed(text) {
    this.stop();
    console.log(`${COLORS.fg.green}✔${COLORS.reset} ${text}`);
  }

  fail(text) {
    this.stop();
    console.log(`${COLORS.fg.red}✖${COLORS.reset} ${text}`);
  }

  warn(text) {
    this.stop();
    console.log(`${COLORS.fg.yellow}⚠${COLORS.reset} ${text}`);
  }

  info(text) {
    this.stop();
    console.log(`${COLORS.fg.blue}ℹ${COLORS.reset} ${text}`);
  }
}

function box(title, content, color = 'white') {
  const width = 60;
  const line = '─'.repeat(width - 2);
  const titleLine = title ? ` ${title} ` : '';
  const topBorder = `┌${line}┐`;
  // Adjust top border to include title if present
  // Simple implementation for now
  
  console.log(COLORS.fg[color] + topBorder + COLORS.reset);
  if (title) {
     console.log(`${COLORS.fg[color]}│${COLORS.reset} ${COLORS.bright}${title.padEnd(width - 4)}${COLORS.reset} ${COLORS.fg[color]}│${COLORS.reset}`);
     console.log(COLORS.fg[color] + `├${line}┤` + COLORS.reset);
  }
  
  content.split('\n').forEach(l => {
    // Simple wrapping or truncating could go here, but we'll assume fit
    console.log(`${COLORS.fg[color]}│${COLORS.reset} ${l.padEnd(width - 4)} ${COLORS.fg[color]}│${COLORS.reset}`);
  });
  console.log(COLORS.fg[color] + `└${line}┘` + COLORS.reset);
}

module.exports = {
  COLORS,
  LOGO,
  Spinner,
  box
};

