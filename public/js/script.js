document.addEventListener("DOMContentLoaded", function() {
    var registrationForm = document.forms["registrationForm"];
    var usernameInput = document.getElementById("username");
    var errorMessage = document.getElementById("error-box");

    // This script only applies to the registration page.
    if (!registrationForm || !errorMessage) {
        return;
    }

    function showError(message) {
        errorMessage.textContent = message;
        errorMessage.style.display = "block";

        setTimeout(function() {
            errorMessage.style.display = "none";
        }, 3000);
    }

    registrationForm.addEventListener("submit", function(event) {
        console.log("Form submitted!");
        errorMessage.textContent = "";

        var username = usernameInput.value;
        var usernamePattern = /^[a-zA-Z][a-zA-Z0-9]{2,}$/;
        if (!usernamePattern.test(username)) {
            showError("Username has to start with an alphabet and have at least 3 characters.");
            event.preventDefault();
            return;
        }

        var passwordInput = document.getElementById("password");
        var password = passwordInput.value;
        var passwordPattern = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;
        if (!passwordPattern.test(password)) {
            showError("Password needs at least 8 characters, 1 uppercase letter, 1 number, and 1 special character.");
            event.preventDefault();
            return;
        }

        var confirmPasswordInput = document.getElementById("confirm_password");
        var confirmPassword = confirmPasswordInput.value;
        if (password !== confirmPassword) {
            showError("Passwords do not match.");
            event.preventDefault();
            return;
        }

        alert("Registration successful!");
    });

    /*
    const read = document.querySelector('ul');
    const countImage = document.getElementById('countImage');
    fetch('https://jsonplaceholder.typicode.com/albums/2/photos')
        .then(res => res.json())
        .then(data => {
            let imageCount = 0;

            data.forEach(post => {
                const container = document.createElement('div');
                container.classList.add('post-container');

                const listItem = document.createElement('li');
                listItem.classList.add('post-item');
                listItem.innerHTML = `
                    <p class="post-id">${post.id}</p>
                    <p><a href="${post.url}" style="color: blue;">Link</a></p>
                    <div class="post-title">${post.title}</div>
                    <img src="${post.url}" alt="Image" class="full-image">
                `;

                container.appendChild(listItem);

                listItem.querySelectorAll('img').forEach(img => {
                    img.addEventListener('click', () => {
                        setTimeout(() => {
                            container.remove();
                            imageCount--;
                            countImage.textContent = `Image Count: ${imageCount}`;
                        });
                    });
                });

                imageCount++;
                read.appendChild(container);
            });
            countImage.textContent = `Image Count: ${imageCount}`;
        });

    document.querySelectorAll('.clickable').forEach(img => {
        img.addEventListener('click', () => {
            img.classList.toggle('clicked');
        });
    });
    */
});
