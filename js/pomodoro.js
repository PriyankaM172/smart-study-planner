(function () {
  class Pomodoro {
    constructor(options) {
      this.display = options.display;
      this.modeLabel = options.modeLabel;
      this.onSessionComplete = options.onSessionComplete;
      this.focusInput = options.focusInput;
      this.breakInput = options.breakInput;
      this.mode = "focus";
      this.timer = null;
      this.startedAt = null;
      this.remainingSeconds = this.focusMinutes * 60;
      this.render();
    }

    get focusMinutes() {
      return Number(this.focusInput.value || 25);
    }

    get breakMinutes() {
      return Number(this.breakInput.value || 5);
    }

    start() {
      if (this.timer) {
        return;
      }
      this.startedAt ||= new Date();
      this.timer = setInterval(() => this.tick(), 1000);
    }

    pause() {
      clearInterval(this.timer);
      this.timer = null;
    }

    reset() {
      this.pause();
      this.startedAt = null;
      this.remainingSeconds = (this.mode === "focus" ? this.focusMinutes : this.breakMinutes) * 60;
      this.render();
    }

    setDurations() {
      if (!this.timer) {
        this.remainingSeconds = (this.mode === "focus" ? this.focusMinutes : this.breakMinutes) * 60;
        this.render();
      }
    }

    tick() {
      this.remainingSeconds -= 1;
      if (this.remainingSeconds <= 0) {
        this.completeMode();
      }
      this.render();
    }

    completeMode() {
      const endedAt = new Date();
      if (this.mode === "focus") {
        this.onSessionComplete({
          type: "focus",
          duration: this.focusMinutes,
          startedAt: this.startedAt.toISOString(),
          endedAt: endedAt.toISOString()
        });
        this.mode = "break";
        this.remainingSeconds = this.breakMinutes * 60;
      } else {
        this.mode = "focus";
        this.remainingSeconds = this.focusMinutes * 60;
      }
      this.startedAt = new Date();
    }

    render() {
      const minutes = Math.floor(this.remainingSeconds / 60).toString().padStart(2, "0");
      const seconds = Math.max(0, this.remainingSeconds % 60).toString().padStart(2, "0");
      this.display.textContent = `${minutes}:${seconds}`;
      this.modeLabel.textContent = this.mode === "focus" ? "Focus" : "Break";
    }
  }

  window.Pomodoro = Pomodoro;
})();
