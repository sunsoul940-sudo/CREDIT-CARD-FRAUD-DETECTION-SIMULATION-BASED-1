
/* =========================
GLOBAL
========================= */

var editRow = null;
var users = [];

/* =========================
PAGE LOAD
========================= */

function fetchUsers(){

fetch("/get_users")

.then(response => response.json())

.then(data => {

console.log(data); // ADD THIS

users = [];

data.forEach(function(user){

users.push({

id:user.id,

name:
user.first_name + " " +
user.last_name,

email:user.email,

status:user.status,

role:user.role

});

});

console.log(users); // ADD THIS

renderUsers();

updateStats();

});

}

/* =========================
BACK
========================= */

function goBack(){

window.location.href = "/home";

}

/* =========================
LOGOUT
========================= */

function logoutUser(){

window.location.href = "/logout";

}
/* =========================
OPEN MODAL
========================= */

function openAddUserModal(){

editRow = null;

document.getElementById(
"modalTitle"
).innerHTML = "Add New User";

document.getElementById(
"userName"
).value = "";

document.getElementById(
"userEmail"
).value = "";

document.getElementById(
"userStatus"
).value = "Active";

document.getElementById(
"userRole"
).value = "user";

document.getElementById(
"addUserModal"
).style.display = "flex";

}

/* =========================
CLOSE MODAL
========================= */

function closeAddUserModal(){

document.getElementById(
"addUserModal"
).style.display = "none";

}

/* =========================
SAVE USER
========================= */

function saveUser(){

let name =
document.getElementById(
"userName"
).value;

let email =
document.getElementById(
"userEmail"
).value;

let status =
document.getElementById(
"userStatus"
).value;

let role =
document.getElementById(
"userRole"
).value;

/* EMPTY CHECK */

if(name == "" || email == ""){

alert("Please Fill All Fields");

return;

}

/* EMAIL CHECK */

if(!email.includes("@")){

alert("Enter Valid Email");

return;

}

/* EDIT */

if(editRow != null){

let index =
editRow.getAttribute("data-index");

fetch(
"/update_user/" + users[index].id,
{
method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({

name:name,

email:email,

role:role

})
})

.then(response => response.json())

.then(data => {

alert(data.message);

fetchUsers();

closeAddUserModal();

});

return;

}

/* ADD */

else{

let nameParts = name.split(" ");

let first_name = nameParts[0];

let last_name = nameParts.slice(1).join(" ");

fetch("/add_user",{

method:"POST",

headers:{
"Content-Type":"application/json"
},

body:JSON.stringify({

first_name:first_name,

last_name:last_name,

email:email,

role:role

})

})

.then(response => response.json())

.then(data => {

alert(data.message);

fetchUsers();


closeAddUserModal();

});

return;

}

/* SAVE */


renderUsers();

updateStats();

closeAddUserModal();

}

/* =========================
RENDER USERS
========================= */

function renderUsers(){

console.log("renderUsers running");

let tableBody =
document.getElementById("tableBody");

console.log(tableBody);

tableBody.innerHTML = "";

users.forEach(function(user,index){

tableBody.innerHTML += `

<tr data-index="${index}">
<td>${user.id}</td>
<td>${user.name}</td>
<td>${user.email}</td>
<td>${user.status}</td>
<td>${user.role}</td>

<td>
<button class="edit-btn"
onclick="editUser(this)">
Edit
</button>

<button class="delete-btn"
onclick="deleteUser(this)">
Delete
</button>
</td>

</tr>

`;

});

console.log(tableBody.innerHTML);

}

/* =========================
EDIT USER
========================= */

function editUser(button){

editRow =
button.parentElement.parentElement;

let index =
editRow.getAttribute("data-index");

document.getElementById(
"modalTitle"
).innerHTML = "Edit User";

document.getElementById(
"userName"
).value =
users[index].name;

document.getElementById(
"userEmail"
).value =
users[index].email;

document.getElementById(
"userStatus"
).value =
users[index].status;

document.getElementById(
"userRole"
).value =
users[index].role;

document.getElementById(
"addUserModal"
).style.display = "flex";

}

/* =========================
DELETE USER
========================= */

function deleteUser(button){

if(confirm(
"Delete This User ?"
)){

let row =
button.parentElement.parentElement;

let index =
row.getAttribute("data-index");

fetch(
"/delete_user/" + users[index].id,
{
method:"POST"
})

.then(response => response.json())

.then(data => {

alert(data.message);

fetchUsers();

});

}

}

/* =========================
SEARCH USERS
========================= */

function searchUsers(){

let input =
document.getElementById(
"searchInput"
).value.toUpperCase();

let table =
document.getElementById(
"userTable"
);

let tr =
table.getElementsByTagName("tr");

for(let i=1; i<tr.length; i++){

let td =
tr[i].getElementsByTagName("td")[1];

if(td){

let textValue =
td.textContent || td.innerText;

if(
textValue.toUpperCase().indexOf(input) > -1
){

tr[i].style.display = "";

}

else{

tr[i].style.display = "none";

}

}

}

}

/* =========================
UPDATE STATS
========================= */

function updateStats(){

document.getElementById(
"totalUsers"
).innerHTML =
users.length;

let active =
users.filter(
user => user.status == "Active"
).length;

let blocked =
users.filter(
user => user.status == "Blocked"
).length;

document.getElementById(
"activeUsers"
).innerHTML =
active;

document.getElementById(
"blockedUsers"
).innerHTML =
blocked;

}
window.onload = function () {
    fetchUsers();
};