class Timer {
    constructor(timerroot, resumeroot) {              

        this.el = {
            timepart1: timerroot.querySelector("#timer__part1"),
            timepart2: timerroot.querySelector("#timer__part2"),
            timediv: timerroot.querySelector("#timer__devider"),
            home: timerroot.querySelector(".timer__btn--home"),
            reset: timerroot.querySelector(".timer__btn--reset"), 
            music: timerroot.querySelector(".timer__btn--music"), 
            whenpart1: resumeroot.querySelector("#when__part1"),
            whenpart2: resumeroot.querySelector("#when__part2"),
            whendiv: resumeroot.querySelector("#when__devider"),
            zone: resumeroot.querySelector("#zone"),
            zoneFull: resumeroot.querySelector("#zone-full"),
            am: resumeroot.querySelector("#am"), 
            timeisup: timerroot.querySelector("#time-is-up"),
            intro: timerroot.querySelector("#intro-music"),
            alert: timerroot.querySelector("#alert"),
            alertIcon: timerroot.querySelector("#alert-icon"),
            newTimer: timerroot.querySelector("#new-timer"),
            endMessage: timerroot.querySelector("#timer-end-message"),
            title: document.querySelector("#timer-title"),
            status: document.querySelector("#timer-status")
        };

        this.announcedStart = false;
        this.announcedOneMinute = false;
        this.isFinished = false;

        this.alert = false;
        this.ampm = true;
        this.originalEnd;             //original end time
        this.originalSeconds = 0;    //original amount of seconds
        this.interval = null;       //timer for 1 second
        this.remainingSeconds = 0; // calculated value
        this.timezoneName;  //full time zone, should be pass outside 
        this.timezoneAbr;  //short timezone name, should be pass outside

        //stop start alerts
        this.el.alert.addEventListener("click", () => {
            if (this.alert) {
                this.alert = false;
                //off alert
                this.el.timeisup.pause();
                this.el.intro.currentTime = 0   
                this.el.alertIcon.src = "/icons/bells-off.png"
                this.el.alert.setAttribute("aria-pressed", "false");
                this.el.alert.title = "Alarm (off)";
                this.announce("Alarm off.");
            } else {
                //on alert
                this.alert = true;
                this.el.alertIcon.src = "/icons/bells-on.png"
                this.el.alert.setAttribute("aria-pressed", "true");
                this.el.alert.title = "Alarm (on)";
                this.announce("Alarm on. It plays just before the timer ends.");
            }
        });

        //stop and return to preset
        this.el.home.addEventListener("click", () => {
            this.stop();            
            location.href = '/';
        });
     

        //restart interval: add to the current time the timer length
        this.el.reset.addEventListener("click", () => {
            this.stop();   

            this.originalEnd = moment.tz(this.timezoneName).add(this.originalSeconds, 'seconds');

            this.clearEndState();
            this.announcedStart = false;
            this.announcedOneMinute = false;

            this.updateInterfaceTime();

            this.start();
        });

        //play music
        this.el.music.addEventListener("click", () => {
            if (this.el.intro.currentTime === 0) {
                this.el.intro.loop = true;
                this.el.intro.play();                
                this.setMusicLabel("Stop music");
            } else {
                this.el.intro.pause();
                this.el.intro.currentTime = 0
                this.setMusicLabel("Play music");
            }
                

        });
    }

    //send a short message to screen readers through the status region
    announce(message) {
        if (this.el.status) {
            this.el.status.textContent = message;
        }
    }

    setMusicLabel(label) {
        this.el.music.setAttribute("aria-label", label);
        this.el.music.title = label;
    }

    //show the finished state once: text, not only red digits, says the time is up
    showEndState() {
        if (this.isFinished) return;
        this.isFinished = true;
        if (this.el.title) this.el.title.textContent = "Time's up";
        if (this.el.endMessage) this.el.endMessage.hidden = false;
        if (this.el.newTimer) this.el.newTimer.hidden = false;
        this.setMusicLabel("Play music");
        document.title = "Time's up - MCT Timer";
        this.announce("Time's up. Class is resuming.");
    }

    clearEndState() {
        this.isFinished = false;
        if (this.el.title) this.el.title.textContent = "Time remaining";
        if (this.el.endMessage) this.el.endMessage.hidden = true;
        if (this.el.newTimer) this.el.newTimer.hidden = true;
    }

    //update numbers and colors.
    updateInterfaceTime() {



        this.remainingSeconds = moment.duration(this.originalEnd.diff(moment().tz(this.timezoneName))).asSeconds() 


        const hours = Math.floor(this.remainingSeconds / (60*60));
        const minutes = Math.floor((this.remainingSeconds / 60) - (hours * 60));
        const seconds = Math.floor(this.remainingSeconds - hours * (60*60) - minutes * 60);


        if (this.remainingSeconds <= 0) {
            this.el.timepart1.textContent = "00";
            this.el.timepart2.textContent = "00";
            this.showEndState();
        } else if (hours === 0) {
            this.el.timepart1.textContent = minutes.toString().padStart(2, "0");
            this.el.timepart2.textContent = seconds.toString().padStart(2, "0");
        } else {
            this.el.timepart1.textContent = hours.toString().padStart(2, "0");
            this.el.timepart2.textContent = minutes.toString().padStart(2, "0");
        }
        
        if (this.remainingSeconds < 0) {
            this.el.timeisup.pause();
            this.el.intro.pause();
            this.el.timepart1.style.color = this.el.timepart2.style.color = this.el.timediv.style.color = "red";
        } else if (this.remainingSeconds < 10 && this.alert) {
            this.el.intro.pause();
            this.el.intro.currentTime = 0
            this.el.timeisup.play();
        } else if (this.remainingSeconds < 60) {           
            this.el.timepart1.style.color = this.el.timepart2.style.color = this.el.timediv.style.color = "red";
        } else if (this.remainingSeconds < 180) {
            this.el.timepart1.style.color = this.el.timepart2.style.color = this.el.timediv.style.color = "darkorange";
        } else {
            this.el.timepart1.style.color = this.el.timepart2.style.color = this.el.timediv.style.color = "black";
        }

        if (this.ampm) { this.el.whenpart1.textContent = this.originalEnd.format('h'); } else { this.el.whenpart1.textContent = this.originalEnd.format('HH'); }
        this.el.whenpart2.textContent = this.originalEnd.format('mm');
        this.el.whendiv.textContent = ":"
        if (this.ampm) { this.el.am.textContent = this.originalEnd.format('A'); }

        this.el.zone.textContent = this.timezoneAbr;
        this.el.zoneFull.textContent = this.timezoneName;

        if (this.remainingSeconds > 0) {
            // Show the countdown in the browser tab, for example "12:34 left - MCT Timer".
            document.title = this.el.timepart1.textContent + ":" + this.el.timepart2.textContent + " left - MCT Timer";

            if (!this.announcedStart) {
                this.announcedStart = true;
                this.announcedOneMinute = this.remainingSeconds <= 60;
                const totalMinutes = Math.ceil(this.remainingSeconds / 60);
                this.announce("Timer started. " + totalMinutes + (totalMinutes === 1 ? " minute" : " minutes") + " left.");
            } else if (!this.announcedOneMinute && this.remainingSeconds <= 60) {
                this.announcedOneMinute = true;
                this.announce("1 minute left.");
            }
        }
    }


    //start new 1sec interval
    start() {
        if (this.remainingSeconds === 0) return;

        this.interval = setInterval(() => {
            this.remainingSeconds--;
            this.updateInterfaceTime();

            if (this.remainingSeconds === 0) {
                this.stop();
            }
        }, 1000);

    }

    //stop for restart
    stop() {
        clearInterval(this.interval);

        this.interval = null;
    }
}
