// common scripts for the website

function outOfScrollPosition(root, element) {
    try {
        // Calculate the scrollbar width: offsetWidth includes the scrollbar, clientWidth doesn't
        var scrollbarWidth = root.offsetWidth - root.clientWidth;
        
        // For absolutely positioned element, adjust the 'right' property by scrollbar width
        // This moves the element left to prevent it from overlapping the scrollbar
        element.style.right = scrollbarWidth + "px";
    } catch (ex) {
        appInsights.TrackException(ex);
        console.log(ex);
    }
}

// Evaluates each password rule separately so callers can report exactly what's missing.
function getPasswordRequirements(pass) {
    pass = pass || '';

    return {
        length: pass.length >= 6,
        upper: /[A-Z]/.test(pass),
        lower: /[a-z]/.test(pass),
        number: /[0-9]/.test(pass)
    };
}

function checkpass(pass) {
    const reqs = getPasswordRequirements(pass);

    return reqs.length && reqs.upper && reqs.lower && reqs.number;
}

// Builds a specific, actionable message listing only the unmet requirements
// (e.g. "Password must have at least 6 characters and include a number.").
function passwordRequirementsMessage(pass) {
    const reqs = getPasswordRequirements(pass);
    const missing = [];

    if (!reqs.length) missing.push("at least 6 characters");
    if (!reqs.upper) missing.push("an uppercase letter");
    if (!reqs.lower) missing.push("a lowercase letter");
    if (!reqs.number) missing.push("a number");

    if (missing.length === 0) {
        return "";
    }

    return "Password must have " + missing.join(", ") + ".";
}




