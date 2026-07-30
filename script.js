const expenseForm = document.getElementById('expenseForm');
const expenseList = document.getElementById('expenseList');
const totalExpense = document.getElementById('totalExpense');
const totalEntries = document.getElementById('totalEntries');
const searchInput = document.getElementById('search');
const filterCategory = document.getElementById('filterCategory');

let expenses =
JSON.parse(localStorage.getItem('expenses')) || [];

let editIndex = null;

expenseForm.addEventListener('submit',(e)=>{

    e.preventDefault();

    const expense = {
        title: document.getElementById('title').value,
        amount: Number(document.getElementById('amount').value),
        category: document.getElementById('category').value,
        date: document.getElementById('date').value
    };

    if(editIndex === null){

        expenses.push(expense);

    }else{

        expenses[editIndex] = expense;
        editIndex = null;
    }

    saveExpenses();

    expenseForm.reset();
});

function saveExpenses(){

    localStorage.setItem(
        'expenses',
        JSON.stringify(expenses)
    );

    renderExpenses();
}

function renderExpenses(){

    expenseList.innerHTML = '';

    let filtered = expenses.filter(expense =>{

        const matchesSearch =
        expense.title.toLowerCase()
        .includes(searchInput.value.toLowerCase());

        const matchesCategory =
        filterCategory.value === 'all'
        ||
        expense.category === filterCategory.value;

        return matchesSearch && matchesCategory;
    });

    filtered.forEach((expense,index)=>{

        expenseList.innerHTML += `
        <tr>

            <td>${expense.title}</td>

            <td>₹${expense.amount}</td>

            <td>${expense.category}</td>

            <td>${expense.date}</td>

            <td>

                <button
                class="edit-btn"
                onclick="editExpense(${index})">
                Edit
                </button>

                <button
                class="delete-btn"
                onclick="deleteExpense(${index})">
                Delete
                </button>

            </td>

        </tr>
        `;
    });

    updateSummary();
    updateChart();
    updateMonthlyReport();
}



function deleteExpense(index){

    expenses.splice(index,1);

    saveExpenses();
}

function editExpense(index){

    const expense = expenses[index];

    document.getElementById('title').value =
    expense.title;

    document.getElementById('amount').value =
    expense.amount;

    document.getElementById('category').value =
    expense.category;

    document.getElementById('date').value =
    expense.date;

    editIndex = index;
}

function updateSummary(){

    const total = expenses.reduce(
        (sum,item)=>sum + item.amount,
        0
    );

    totalExpense.textContent = `₹${total}`;

    totalEntries.textContent =
    expenses.length;
}

let chart;

function updateChart(){

    const categories = {};

    expenses.forEach(expense=>{

        categories[expense.category] =
        (categories[expense.category] || 0)
        +
        expense.amount;
    });

    const labels = Object.keys(categories);
    const data = Object.values(categories);

    if(chart){
        chart.destroy();
    }

    chart = new Chart(
        document.getElementById('expenseChart'),
        {
            type:'pie',
            data:{
                labels,
                datasets:[{
                    data
                }]
            }
        }
    );
}

document
.getElementById('themeBtn')
.addEventListener('click',()=>{

    document.body.classList.toggle('dark');
});

searchInput.addEventListener(
    'input',
    renderExpenses
);

filterCategory.addEventListener(
    'change',
    renderExpenses
);

renderExpenses();

function updateMonthlyReport(){

    const currentMonth =
    new Date().getMonth();

    const currentYear =
    new Date().getFullYear();

    const total = expenses
    .filter(expense=>{

        const date =
        new Date(expense.date);

        return (
            date.getMonth() === currentMonth &&
            date.getFullYear() === currentYear
        );
    })
    .reduce((sum,item)=>sum + item.amount,0);

    document.getElementById(
        'monthlyReport'
    ).textContent = `₹${total}`;
}