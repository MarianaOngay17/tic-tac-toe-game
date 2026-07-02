document.addEventListener('DOMContentLoaded', async function(){
    await selectMark();
});

function selectMark(){
    const buttons = document.querySelectorAll('.new-game__mark');

    buttons.forEach(item => {
        item.addEventListener('click', function(){
            buttons.forEach(t => t.classList.remove('new-game__mark--active'));
            item.classList.add('new-game__mark--active');
        });
    });
}

