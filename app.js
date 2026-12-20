// helper functions
const $ = (id) => document.getElementById(id);
// set variables

// request info
const userName = "ahmedAljyar"

// data
let reposList = [];
let languages = {};

// get elements
let searchBtn = $("search-btn");
let searchEl = $("search-el");
let searchValue = "";
let filterBtn = $("filter-btn");
let filterMenu = $("filter-menu");
let filterRemoveSelection = $("remove-selection");
let message = $("message")

// handle events

// search
searchBtn.addEventListener("click", () => {
    searchValue = searchEl.value;
    // apply search
    applyFilterSearch(reposList, searchValue);
});
searchEl.addEventListener("keypress", (event) => {
    if (event.key == "Enter") {
        searchValue = searchEl.value;
        // apply search
        applyFilterSearch(reposList, searchValue);
    }
})

// toggle filter menu
filterBtn.addEventListener("click", () => {
    if (Object.keys(languages).length) filterMenu.classList.toggle("show")
});

// select filter in menu
filterMenu.getElementsByTagName("ul")[0].addEventListener("click", (event) => {
    let el = event.target;
    if (el.tagName == "LI") {
        // select filter
        el.classList.toggle("active")
        languages[el.getAttribute("value")] = !languages[el.getAttribute("value")]
        // filter
        applyFilterSearch(reposList, searchValue);
    }
});

// diselect all filters
filterRemoveSelection.addEventListener("click", () => {
    let lis = filterMenu.getElementsByTagName("ul")[0].getElementsByTagName("li");
    for (let i = 0; i < lis.length; i++) {
        lis[i].classList.remove("active");
    }
    for (let i in languages) {
        languages[i] = false;
    }
    applyFilterSearch(reposList, searchValue);
});

// search function
function search(repos, text) {
    let searchedRepos = [];
    if (text != "") {
        for (const repo of repos) {
            if (repo.name.toLowerCase().includes(text.toLowerCase())) {
                searchedRepos.push(repo);
            }
        }
    } else {
        searchedRepos = repos;
    }
    return searchedRepos;
}

// filter function
function filter(repos) {
    filteredRepos = []
    // filter langs
    let filterOn = false
    for (const i in languages) {
        if (languages[i]) {
            filterOn = true
        }
    }
    if (filterOn) {
        for (const repo of repos) {
            for (const lang of repo.languages) {
                if (languages[lang]) {
                    filteredRepos.push(repo);
                    break;
                }
            }
        }
    } else {
        filteredRepos = repos;
    }
    return filteredRepos
}

// apply filter and search
function applyFilterSearch(repos, text) {
    renderRepos(filter(search(repos, text)));
}

// render repos
function renderRepos (repos) {
    // prepare repos value
    let reposHtml = ``
    for (const repo of repos) {
        let langsHtml = ``
        for (const lang of repo.languages) {
            langsHtml += `<div class="lang">${lang}</div>`
        }
        reposHtml += `
        <div class="box">
            <h2><a href="${repo.url}" target="_blank" rel="noopener noreferrer">${repo.name}</a></h2>
            <p class="description">${repo.description}</p>
            <div class="langs">
                ${langsHtml}
            </div>
        </div>
    `
    }
    // set repos to dom
    $("repos").innerHTML = reposHtml
    if (repos.length == 0) {
        message.style.display = "block"
        message.textContent = "there is no results"
    } else {
        message.style.display = "none"
    }
}

// fetch data from github api
async function getRepos() {
    // get repos
    try{
        const url = `https://api.github.com/users/${userName}/repos`;
        const res = await fetch(url);
        if (!res.ok) {
            throw new Error(`HTTP error status: ${res.status}`);
        }
        const repos = await res.json();
        return await Promise.all(repos.map(async (repo) => {
            return {name: repo.name, description: repo.description, languages: await getRepoLangs(repo), url: repo.html_url};
        }));
    } catch (error) {
        console.error("Error fetching repos", error);
        return [];
    }
}
async function getRepoLangs(repo) {
    try {
        const res = await fetch(repo.languages_url);
        if (!res.ok) {
            throw new Error(`HTTP error status: ${res.status}`)
        }
        const languages = Object.keys(await res.json());
        return languages
    } catch (error) {
        console.error(error);
        return []
    }
}

getRepos().then((repos) => {
    // set repos var
    reposList = repos
    // set langs var
    // menu list items
    let filterItems = ``
    for (let repo of repos) {
        for (let lang of repo.languages) {
            if (!(lang in languages)) {
                languages[lang] = false
                // add list item to the menu
                filterItems += `<li value="${lang}">${lang}</li>`
            }
        }
    }
    filterMenu.getElementsByTagName("ul")[0].innerHTML = filterItems;
    renderRepos(reposList);
})

// test values
    // reposList = [
    //     {name: "project", description: "this is project",languages: ["css", "html"], url: "https://www.google.com"},
    //     {name: "project2", description: "this is project2",languages: ["css", "html", "js"], url: "https://www.youtube.com"}
    // ]
    // renderRepos(reposList);
