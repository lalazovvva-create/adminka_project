const GENRES_URL = "/api/genres/";
const MOVIES_URL = "/api/movies/";

function getCookie(name) {

    let cookieValue = null;

    if (document.cookie) {

        const cookies = document.cookie.split(";");

        for (let cookie of cookies) {

            cookie = cookie.trim();

            if (cookie.startsWith(name + "=")) {

                cookieValue = decodeURIComponent(
                    cookie.substring(name.length + 1)
                );
            }
        }
    }

    return cookieValue;
}

const csrftoken = getCookie("csrftoken");

async function loadGenres() {

    const response = await fetch(GENRES_URL);
    const genres = await response.json();

    let html = "";

    genres.forEach(genre => {

        html += `
        <tr>
            <td>${genre.id}</td>
            <td>${genre.name}</td>
            <td>${genre.description}</td>

       <td>

   <button
    class="edit"
    onclick="editGenre(${genre.id})">
    Edit
</button>

    <button
        class="delete"
        onclick="deleteGenre(${genre.id})">
        Delete
    </button>

</td>
        </tr>
        `;
    });

    document.getElementById(
        "genresTable"
    ).innerHTML = html;

    const genreFilter =
        document.getElementById(
            "movieGenreFilter"
        );

    const movieGenre =
        document.getElementById(
            "movieGenre"
        );

    if (genreFilter) {

        genreFilter.innerHTML =
            `<option value="">All Genres</option>`;

        genres.forEach(genre => {

            genreFilter.innerHTML += `
            <option value="${genre.id}">
                ${genre.name}
            </option>
            `;
        });
    }

    if (movieGenre) {

        movieGenre.innerHTML = "";

        genres.forEach(genre => {

            movieGenre.innerHTML += `
            <option value="${genre.id}">
                ${genre.name}
            </option>
            `;
        });
    }
}

async function createGenre() {

    const name =
        document.getElementById(
            "genreName"
        ).value;

    const description =
        document.getElementById(
            "genreDescription"
        ).value;

    if (!name.trim()) {
        alert("Genre name required");
        return;
    }

    const response =
        await fetch(
            GENRES_URL,
            {
                method: "POST",
                headers: {
                    "Content-Type":
                        "application/json",
                    "X-CSRFToken":
                        csrftoken
                },
                body: JSON.stringify({
                    name,
                    description
                })
            }
        );

    console.log(
        "STATUS:",
        response.status
    );

    console.log(
        await response.text()
    );

    if (!response.ok) {
        alert("Ошибка создания жанра");
        return;
    }

    document.getElementById(
        "genreName"
    ).value = "";

    document.getElementById(
        "genreDescription"
    ).value = "";

    loadGenres();
}

async function editGenre(id) {

    const name = prompt("Новое название жанра");

    if (!name) return;

    const description =
        prompt("Новое описание жанра") || "";

    const response = await fetch(
        GENRES_URL + id + "/",
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": csrftoken
            },
            body: JSON.stringify({
                name,
                description
            })
        }
    );

    if (!response.ok) {
        alert("Ошибка редактирования");
        return;
    }

    loadGenres();
}
async function createMovie() {

    const title =
        document.getElementById(
            "movieTitle"
        ).value;

    const description =
        document.getElementById(
            "movieDescription"
        ).value;

    const release_year =
        document.getElementById(
            "movieYear"
        ).value;

    const genre =
        document.getElementById(
            "movieGenre"
        ).value;

    const poster =
        document.getElementById(
            "moviePoster"
        ).files[0];

    const trailer =
        document.getElementById(
            "movieTrailer"
        ).files[0];

    const formData =
        new FormData();

    formData.append(
        "title",
        title
    );

    formData.append(
        "description",
        description
    );

    formData.append(
        "release_year",
        release_year
    );

    formData.append(
        "genre",
        genre
    );

    if (poster) {
        formData.append(
            "poster",
            poster
        );
    }

    if (trailer) {
        formData.append(
            "trailer",
            trailer
        );
    }

    const response =
        await fetch(
            MOVIES_URL,
            {
                method: "POST",
                headers: {
                    "X-CSRFToken":
                        csrftoken
                },
                body: formData
            }
        );

    console.log(
        "STATUS:",
        response.status
    );

    console.log(
        await response.text()
    );

    if (!response.ok) {
        alert("Ошибка создания фильма");
        return;
    }

    loadMovies();
}
async function editMovie(id) {

    const title =
        prompt("Название фильма");

    if (!title) return;

    const release_year =
        prompt("Год выпуска");

    const response = await fetch(
        MOVIES_URL + id + "/",
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": csrftoken
            },
            body: JSON.stringify({
                title,
                release_year
            })
        }
    );

    if (!response.ok) {
        alert("Ошибка редактирования");
        return;
    }

    loadMovies();
}

async function deleteGenre(id) {

    const response = await fetch(
        GENRES_URL + id + "/",
        {
            method: "DELETE",
            headers: {
                "X-CSRFToken": csrftoken
            }
        }
    );

    if (!response.ok) {

        const data = await response.json();

        alert(
            data.error ||
            "Cannot delete genre"
        );

        return;
    }

    loadGenres();
}

async function loadMovies() {



    let url = MOVIES_URL + "?";

    const title =
        document.getElementById(
            "searchTitle"
        )?.value;

    const genre =
        document.getElementById(
            "movieGenreFilter"
        )?.value;

    const yearFrom =
        document.getElementById(
            "yearFrom"
        )?.value;

    const yearTo =
        document.getElementById(
            "yearTo"
        )?.value;

    if (title) {
        url += `title=${encodeURIComponent(title)}&`;
    }

    if (genre) {
        url += `genre=${genre}&`;
    }

    if (yearFrom) {
        url += `year_from=${yearFrom}&`;
    }

    if (yearTo) {
        url += `year_to=${yearTo}&`;
    }

    const response =
        await fetch(url);

    const movies =
        await response.json();

    let html = "";

    movies.forEach(movie => {

        html += `
        <tr>

            <td>
                <img
                    src="${movie.poster}"
                    class="poster"
                    alt="${movie.title}">
            </td>

            <td>
                ${movie.title}
            </td>

            <td>
                ${movie.release_year}
            </td>

            <td>
                <video controls width="200">
                    <source
                        src="${movie.trailer}"
                        type="video/mp4">
                </video>
            </td>

           <td>

    <button
    class="edit"
    onclick="editMovie(${movie.id})">
    Edit
</button>

    <button
        class="delete"
        onclick="deleteMovie(${movie.id})">
        Delete
    </button>

</td>

        </tr>
        `;
    });

    document.getElementById(
        "moviesTable"
    ).innerHTML = html;
}

async function deleteMovie(id) {

    const response = await fetch(
        MOVIES_URL + id + "/",
        {
            method: "DELETE",
            headers: {
                "X-CSRFToken": csrftoken
            }
        }
    );

    if (!response.ok) {
        alert("Delete error");
        return;
    }

    loadMovies();
}

function showGenres() {

    document
        .getElementById(
            "genresSection"
        )
        .classList.remove("hidden");

    document
        .getElementById(
            "moviesSection"
        )
        .classList.add("hidden");
}

function showMovies() {

    document
        .getElementById(
            "moviesSection"
        )
        .classList.remove("hidden");

    document
        .getElementById(
            "genresSection"
        )
        .classList.add("hidden");

    loadMovies();
}

function logoutUser() {

    window.location.href =
        "/logout/";
}

loadGenres();
loadMovies();