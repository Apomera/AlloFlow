(() => {
    'use strict';
    const byId = id => document.getElementById(id);
    const form = byId('questions');
    const result = byId('result');
    const accessSteps = {
        reading: 'Compare the original and shorter readings. Check language, voice and pronunciation with a fluent reader.',
        keys: 'Complete the activity without a mouse. Verify focus, switch timing, selection and a way to exit.',
        vision: 'Try zoom and a screen reader on the intended device. Verify reading order, image descriptions and labels.',
        choice: 'Offer speech, drawing or a communication board. Confirm the response method with the learner and their team.'
    };

    function suggest({ devices, ai, internet, storage, access, support }) {
        const steps = [];
        let title, reason, href, link;
        if (ai === 'none' || ai === 'unknown') {
            title = 'Rehearse with your own approved materials';
            reason = 'Your AI policy comes first. Use a familiar school text and a teacher-written question on paper until the origin of any new materials has been reviewed.';
            href = 'without-ai.html';
            link = 'Check material origins';
        } else if (devices === 'paper' || storage === 'paper' || storage === 'review') {
            title = 'Start with a paper lesson';
            reason = 'Try a teacher-led reading and a spoken or drawn response. You can compare supports without saving student answers on a device.';
            href = 'water-cycle-lesson.html';
            link = 'Print the sample lesson';
        } else if (devices === 'shared' || storage === 'school' || (devices === 'managed' && support === 'it')) {
            title = 'Run a staff-only device rehearsal';
            reason = 'Test a fictional lesson with the person responsible for devices. Check browser records, shared profiles and downloads before allowing student work.';
            href = 'guide/for-your-it-department.html';
            link = 'Open the IT guide';
        } else if (internet !== 'online') {
            title = 'Try a downloaded practice file';
            reason = 'Prepare one file while connected. Open the saved copy on a school device with the network off and check how work would return.';
            href = 'try.html';
            link = 'Get a sample file';
        } else {
            title = 'Try a teacher-prepared browser lesson';
            reason = 'Start with a reviewed reading in a school browser. Compare two response formats before adding accounts or live AI.';
            href = './#classroom-example';
            link = 'Try the reading';
        }

        steps.push({
            none: 'Confirm the origin of text, illustrations and recordings. Exclude AI-generated materials and local models.',
            unknown: 'Ask your district which tools and prepared materials are permitted. Keep AI disabled while you check.',
            offline: 'Confirm that prepared resources are permitted. Check that the activity opens with student AI off.',
            teacher: 'Use only the approved teacher service with sample content. Check the draft and verify that student AI is off.',
            approved: 'Check the specific AI activity, provider, age rules and student settings. Offer a way to participate without live AI.'
        }[ai]);
        steps.push({
            paper: 'Choose a paper or spoken response that everyone can use.',
            shared: 'Switch users after the rehearsal. Confirm another user cannot see prior work or keys.',
            individual: 'Try the lesson on a typical student device with ordinary school permissions.',
            managed: 'Ask IT to verify browser policies and the exact services the activity contacts.'
        }[devices]);
        steps.push(internet === 'online' ? 'Test access through the school network and keep a paper alternative.' :
            'Prepare copies in advance. Rehearse with Wi-Fi off, including any audio or assistive tools.');
        steps.push({
            review: 'Use fictional examples. Identify who can approve storage, access and retention.',
            paper: 'Avoid digital responses and exports. Agree how paper work will be returned or destroyed.',
            school: 'Confirm the district destination. Check for extra browser or downloaded copies before allowing real records.',
            local: 'Check who can open files, how progress is recovered and how to delete copies.'
        }[storage]);
        steps.push(accessSteps[access]);
        steps.push({
            teacher: 'Keep setup simple. Identify a school contact before adding new services.',
            team: 'Ask your school technology contact to repeat setup and recovery independently.',
            it: 'Assign an IT owner to check maintenance, costs and a way to export work if the trial ends.'
        }[support]);
        steps.push('Tell families what is involved. Set a review date to compare access, teacher time and student explanations.');
        return { title, reason, href, link, steps };
    }

    function edit() {
        result.hidden = true;
        form.hidden = false;
        byId('steps').replaceChildren();
        byId('summary').textContent = '';
        byId('devices').focus();
    }
    form.addEventListener('submit', event => {
        event.preventDefault();
        const fields = [...form.querySelectorAll('select')];
        const plan = suggest(Object.fromEntries(fields.map(field => [field.id, field.value])));
        byId('plan-heading').textContent = plan.title;
        byId('reason').textContent = plan.reason;
        byId('summary').textContent = fields.map(field => field.selectedOptions[0].textContent).join(' · ');
        byId('start').href = plan.href;
        byId('start').textContent = plan.link;
        byId('steps').replaceChildren(...plan.steps.map(step => {
            const label = document.createElement('label');
            label.className = 'check';
            const box = document.createElement('input');
            box.type = 'checkbox';
            label.append(box, step);
            return label;
        }));
        form.hidden = true;
        result.hidden = false;
        byId('plan-heading').focus();
    });
    byId('clear').onclick = () => { form.reset(); edit(); };
    byId('edit').onclick = edit;
    byId('print').onclick = () => window.print();
    form.hidden = false;
})();
