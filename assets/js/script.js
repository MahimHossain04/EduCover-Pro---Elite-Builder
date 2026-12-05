const pageSizes = {
    a3: { width: 297, height: 420 },
    a4: { width: 210, height: 297 },
    a5: { width: 148, height: 210 },
    letter: { width: 215.9, height: 279.4 },
    legal: { width: 215.9, height: 355.6 },
    tabloid: { width: 279.4, height: 431.8 }
};

const fieldConfigs = [
    { id: 'uni', label: 'University name', prefix: '', size: 20, align: 'center', position: 'top' },
    { id: 'me', label: 'Submitted by', prefix: '', size: 16, align: 'center', position: 'bottom' },
    { id: 'faculty', label: 'Faculty', prefix: 'Faculty of ', size: 18, align: 'center', position: 'top' },
    { id: 'dept', label: 'Department', prefix: 'Department of ', size: 18, align: 'center', position: 'top' },
    { id: 'sem', label: 'Semester', prefix: 'Semester: ', size: 18, align: 'center', position: 'top' },
    { id: 'code', label: 'Course code', prefix: 'Course Code: ', size: 18, align: 'center', position: 'top' },
    { id: 'course', label: 'Course name', prefix: 'Course Name: ', size: 19, align: 'center', position: 'top' },
    { id: 'sec', label: 'Section', prefix: 'Section: ', size: 17, align: 'center', position: 'top' },
    { id: 'grp', label: 'Group', prefix: 'Group: ', size: 17, align: 'center', position: 'top' },
    { id: 'top', label: 'Topic name', prefix: '', size: 16, align: 'center', position: 'bottom' },
    { id: 'teach', label: 'Supervised by', prefix: '', size: 16, align: 'left', position: 'bottom' },
    { id: 'date', label: 'Submission date', prefix: '', type: 'date', size: 15, align: 'left', position: 'bottom' }
];

function createSpacingControl(id) {
    return `
        <label class="gap-control" for="gap-${id}">
            <span>Space above</span>
            <input type="range" id="gap-${id}" min="0" max="40" step="1" value="0" aria-label="Space above in millimeters">
            <output id="gapVal-${id}" for="gap-${id}">0 mm</output>
        </label>
    `;
}

function createStyleTools(id, size, align) {
    return `
        <div class="style-tools" data-style-for="${id}">
            <select id="font-${id}" aria-label="${id} font">
                <option value="'Times New Roman'" selected>Times New Roman</option>
                <option value="Georgia">Georgia</option>
                <option value="Garamond">Garamond</option>
                <option value="'Palatino Linotype'">Palatino Linotype</option>
                <option value="Cambria">Cambria</option>
                <option value="Arial">Arial</option>
                <option value="Verdana">Verdana</option>
                <option value="Tahoma">Tahoma</option>
                <option value="'Trebuchet MS'">Trebuchet MS</option>
                <option value="'Courier New'">Courier New</option>
            </select>
            <input type="number" id="sz-${id}" value="${size}" min="8" max="72" aria-label="${id} font size">
            <input type="color" id="color-${id}" value="#111827" aria-label="${id} text color">
            <button class="btn-tool" id="b-${id}" type="button" aria-label="Toggle bold">B</button>
            <button class="btn-tool ${align === 'left' ? 'active' : ''}" id="al-${id}-left" type="button" aria-label="Align left">L</button>
            <button class="btn-tool ${align === 'center' ? 'active' : ''}" id="al-${id}-center" type="button" aria-label="Align center">C</button>
            <button class="btn-tool ${align === 'right' ? 'active' : ''}" id="al-${id}-right" type="button" aria-label="Align right">R</button>
            ${createSpacingControl(id)}
        </div>
    `;
}

fieldConfigs.forEach(field => {
    if (field.id === 'uni' || field.id === 'me') return;
    const container = document.getElementById(
        field.position === 'top' ? 'top-fields' : 'bottom-fields'
    );
    const card = document.createElement('section');
    card.className = 'input-card';
    card.innerHTML = `
        <label for="in-${field.id}">${field.label}</label>
        <input
            type="${field.type || 'text'}"
            class="text-input"
            id="in-${field.id}"
            aria-label="${field.label}"
        >
        ${createStyleTools(field.id, field.size, field.align)}
    `;
    container.appendChild(card);
    card.querySelector(`#in-${field.id}`).addEventListener('input', () => updateView(field.id));
});

const memberHeaders = [
    { label: 'Name', key: 'name' },
    { label: 'ID', key: 'id' }
];

function setPageDimensions() {
    const size = pageSizes[document.getElementById('pageSizeSelect').value];
    const orientation = document.getElementById('pageOrientation').value;
    const width = orientation === 'landscape' ? size.height : size.width;
    const height = orientation === 'landscape' ? size.width : size.height;

    document.documentElement.style.setProperty('--page-width', `${width}mm`);
    document.documentElement.style.setProperty('--page-height', `${height}mm`);
    document.documentElement.style.setProperty('--page-ratio', `${width / height}`);
}

function clearLogo() {
    const image = document.getElementById('viewLogo');
    image.onload = null;
    image.onerror = null;
    image.removeAttribute('src');
    image.style.display = 'none';
    document.getElementById('out-logo-box').classList.remove('visible');

    const previewImage = document.getElementById('logoPreviewImage');
    previewImage.removeAttribute('src');
    document.getElementById('logoPreview').classList.remove('has-image');
}

function applySpacing(id, target) {
    const control = document.getElementById(`gap-${id}`);
    if (!control || !target) return;
    target.style.setProperty('--extra-gap', `${control.value}mm`);
    const output = document.getElementById(`gapVal-${id}`);
    if (output) output.value = `${control.value} mm`;
}

function showLogo(source, statusText) {
    const image = document.getElementById('viewLogo');
    const previewImage = document.getElementById('logoPreviewImage');
    const preview = document.getElementById('logoPreview');
    const status = document.getElementById('logoStatus');

    image.onload = () => {
        image.style.display = 'block';
        document.getElementById('out-logo-box').classList.add('visible');
        status.textContent = statusText;
    };
    image.onerror = () => {
        clearLogo();
        status.textContent = 'This image could not be loaded. Please choose another logo file.';
    };
    previewImage.onload = () => preview.classList.add('has-image');
    previewImage.onerror = () => preview.classList.remove('has-image');

    const size = document.getElementById('logoSize').value;
    image.style.width = `${size}px`;
    image.src = source;
    previewImage.src = source;
}

function updateLabelType() {
    const selection = document.getElementById('in-label-type').value;
    const customInput = document.getElementById('custom-label-type');
    const target = document.getElementById('out-label-box');
    const isCustom = selection === 'other';

    customInput.hidden = !isCustom;
    const label = isCustom ? customInput.value.trim() : selection;
    target.textContent = label;
    target.classList.toggle('visible', Boolean(label));
    applySpacing('label', target);
}

function setAlign(id, align) {
    document.querySelectorAll(`[id^="al-${id}-"]`).forEach(button => {
        button.classList.remove('active');
    });
    const activeButton = document.getElementById(`al-${id}-${align}`);
    if (activeButton) activeButton.classList.add('active');
    updateView(id);
}

function updateView(id) {
    const config = fieldConfigs.find(field => field.id === id);
    const input = document.getElementById(`in-${id}`);
    if (!config || !input) return;

    const value = input.value.trim();
    const target = document.getElementById(`out-${id}`);
    if (id === 'me') {
        updateSingleSubmission();
        return;
    }

    const dateBox = document.getElementById('out-date-box');
    const row = id === 'teach' ? document.getElementById('row-teach') : null;
    applySpacing(id, id === 'teach' ? row : id === 'date' ? dateBox : target);

    if (id === 'date') {
        dateBox.textContent = value ? `Date of submission: ${value}` : '';
        dateBox.classList.toggle('visible', Boolean(value));
        if (value) applyTextStyle(id, dateBox);
    } else {
        target.textContent = value ? `${config.prefix}${value}` : '';
        target.classList.toggle('visible', Boolean(value));
        if (value) applyTextStyle(id, target);
        if (row) row.classList.toggle('visible', Boolean(value));
    }

    updateSubmissionInfoVisibility();
}

function updateSingleSubmission() {
    const name = document.getElementById('in-me').value.trim();
    const studentId = document.getElementById('in-student-id').value.trim();
    const includeDepartment = document.getElementById('include-sub-dept').checked;
    const department = document.getElementById('in-sub-dept').value.trim();
    const includeSignature = document.getElementById('include-sub-signature').checked;

    document.getElementById('out-me').textContent = name;
    document.getElementById('out-student-id').textContent = studentId;
    document.getElementById('out-sub-dept').textContent = department;
    document.getElementById('single-name-item').hidden = !name;
    document.getElementById('single-id-item').hidden = !studentId;
    document.getElementById('single-dept-item').hidden = !includeDepartment || !department;
    document.getElementById('single-signature-item').hidden = !includeSignature;
    document.getElementById('in-sub-dept').hidden = !includeDepartment;

    const preview = document.getElementById('single-submission-preview');
    const layout = document.getElementById('singleSubmissionLayout').value;
    const alignment = document.querySelector('#al-me-left.active, #al-me-center.active, #al-me-right.active');
    const alignValue = alignment && alignment.id.endsWith('-left')
        ? 'left'
        : alignment && alignment.id.endsWith('-right') ? 'right' : 'center';
    preview.classList.toggle('horizontal', layout === 'horizontal');
    preview.classList.toggle('vertical', layout !== 'horizontal');
    preview.style.justifyContent = layout === 'horizontal'
        ? (alignValue === 'left' ? 'flex-start' : alignValue === 'right' ? 'flex-end' : 'center')
        : 'flex-start';
    applyTextStyle('me', preview);
    applySpacing('me', document.getElementById('row-me'));
    updateSubmissionInfoVisibility();
}

function applyTextStyle(id, target) {
    const size = document.getElementById(`sz-${id}`);
    const font = document.getElementById(`font-${id}`);
    const color = document.getElementById(`color-${id}`);
    const bold = document.getElementById(`b-${id}`);
    const alignment = document.querySelector(`#al-${id}-left.active, #al-${id}-center.active, #al-${id}-right.active`);

    if (size) target.style.fontSize = `${Math.max(8, Math.min(72, Number(size.value) || 16))}px`;
    if (font) target.style.fontFamily = font.value;
    if (color) target.style.color = color.value;
    if (bold) target.style.fontWeight = bold.classList.contains('active') ? '700' : '400';
    if (alignment) target.style.textAlign = alignment.id.endsWith('-left')
        ? 'left'
        : alignment.id.endsWith('-right') ? 'right' : 'center';
}

function updateSubmissionInfoVisibility() {
    const hasTeacher = Boolean(document.getElementById('in-teach').value.trim());
    const hasSingleStudent = document.getElementById('submissionMode').value === 'single'
        && document.querySelector('#single-submission-preview .single-submission-item:not([hidden])') !== null;
    document.getElementById('out-sub-info').classList.toggle('visible', hasTeacher || hasSingleStudent);
    document.getElementById('row-me').classList.toggle('visible', hasSingleStudent);
}

function toggleBold(id) {
    document.getElementById(`b-${id}`).classList.toggle('active');
    updateView(id);
}

function renderMemberHeaders() {
    const controls = document.getElementById('member-headers');
    const headRow = document.getElementById('member-head-row');
    controls.replaceChildren();
    headRow.replaceChildren();

    memberHeaders.forEach((header, index) => {
        const control = document.createElement('div');
        control.className = 'column-entry';

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'text-input';
        input.value = header.label;
        input.setAttribute('aria-label', `Column ${index + 1} heading`);
        const th = document.createElement('th');
        th.textContent = header.label;
        input.addEventListener('input', () => {
            header.label = input.value;
            th.textContent = header.label;
            const columnLabel = header.label || `Column ${index + 1}`;
            document.querySelectorAll('.member-entry').forEach(entry => {
                const memberInput = entry.querySelectorAll('input')[index];
                if (!memberInput) return;
                memberInput.placeholder = columnLabel;
                memberInput.setAttribute('aria-label', `${columnLabel} member value`);
            });
            const remove = control.querySelector('button');
            if (remove) remove.setAttribute('aria-label', `Remove ${header.label || 'column'} column`);
            updateMembers();
        });
        control.appendChild(input);

        if (index >= 2) {
            const remove = document.createElement('button');
            remove.type = 'button';
            remove.textContent = '×';
            remove.setAttribute('aria-label', `Remove ${header.label || 'column'} column`);
            remove.addEventListener('click', () => removeMemberColumn(index));
            control.appendChild(remove);
        } else {
            const spacer = document.createElement('span');
            control.appendChild(spacer);
        }
        controls.appendChild(control);
        headRow.appendChild(th);
    });
}

function createMemberEntry(values) {
    const entry = document.createElement('div');
    entry.className = 'member-entry';

    memberHeaders.forEach((header, index) => {
        const input = document.createElement('input');
        input.type = 'text';
        input.value = values[index] || '';
        input.placeholder = header.label || `Column ${index + 1}`;
        input.setAttribute('aria-label', `${header.label || `Column ${index + 1}`} member value`);
        input.addEventListener('input', updateMembers);
        entry.appendChild(input);
    });

    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'btn-remove';
    remove.textContent = '×';
    remove.setAttribute('aria-label', 'Remove member');
    remove.addEventListener('click', () => {
        entry.remove();
        updateMembers();
    });
    entry.appendChild(remove);
    document.getElementById('member-inputs').appendChild(entry);
}

function addMember() {
    createMemberEntry([]);
    updateMembers();
}

function addMemberColumn() {
    const values = Array.from(document.querySelectorAll('.member-entry'), entry =>
        Array.from(entry.querySelectorAll('input')).map(input => input.value)
    );
    const nextNumber = memberHeaders.length + 1;
    memberHeaders.push({ label: nextNumber === 3 ? 'Department' : `Column ${nextNumber}` });
    renderMemberHeaders();
    document.getElementById('member-inputs').replaceChildren();
    values.forEach(createMemberEntry);
    updateMembers();
}

function removeMemberColumn(index) {
    if (index < 2) return;
    const values = Array.from(document.querySelectorAll('.member-entry'), entry =>
        Array.from(entry.querySelectorAll('input')).map(input => input.value)
    );
    memberHeaders.splice(index, 1);
    renderMemberHeaders();
    document.getElementById('member-inputs').replaceChildren();
    values.forEach(row => {
        row.splice(index, 1);
        createMemberEntry(row);
    });
    updateMembers();
}

function updateMembers() {
    const body = document.getElementById('member-body');
    body.replaceChildren();

    document.querySelectorAll('.member-entry').forEach(entry => {
        const inputs = Array.from(entry.querySelectorAll('input'));
        if (!inputs.some(input => input.value.trim())) return;

        const row = document.createElement('tr');
        inputs.forEach(input => {
            const cell = document.createElement('td');
            cell.textContent = input.value;
            row.appendChild(cell);
        });
        body.appendChild(row);
    });

    const isGroup = document.getElementById('submissionMode').value === 'group';
    document.getElementById('table-render').classList.toggle('visible', isGroup);
}

function updateSubmissionMode() {
    const isGroup = document.getElementById('submissionMode').value === 'group';
    document.getElementById('single-submission-fields').hidden = isGroup;
    document.getElementById('group-submission-fields').hidden = !isGroup;
    updateMembers();
    updateSubmissionInfoVisibility();
}

function setSettingsPanelVisible(isVisible) {
    const hideButton = document.getElementById('hideSettings');
    const showButton = document.getElementById('showSettings');
    document.body.classList.toggle('settings-collapsed', !isVisible);
    hideButton.setAttribute('aria-expanded', String(isVisible));
    showButton.setAttribute('aria-expanded', String(isVisible));
    showButton.hidden = isVisible;
    (isVisible ? hideButton : showButton).focus();
}

function toggleTheme() {
    const root = document.documentElement;
    const isDark = root.dataset.theme !== 'dark';
    const button = document.getElementById('themeToggle');
    root.dataset.theme = isDark ? 'dark' : 'light';
    button.textContent = isDark ? 'Day mode' : 'Dark mode';
    button.setAttribute('aria-label', `Switch to ${isDark ? 'day' : 'dark'} mode`);
    button.setAttribute('aria-pressed', String(isDark));
    document.querySelector('meta[name="theme-color"]').content = isDark ? '#0b1120' : '#f4f7fb';
}

function resizeLogo(value) {
    document.getElementById('viewLogo').style.width = `${value}px`;
    document.getElementById('sizeVal').value = `${value}px`;
    document.getElementById('sizeVal').textContent = `${value}px`;
}

function handleLogoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
        window.alert('Please choose an image file for the university logo.');
        event.target.value = '';
        return;
    }

    const reader = new FileReader();
    reader.onload = () => showLogo(reader.result, 'Logo loaded.');
    reader.onerror = () => {
        document.getElementById('logoStatus').textContent = 'The selected logo could not be read. Please try another image.';
        window.alert('The selected logo could not be read. Please try another image.');
    };
    reader.readAsDataURL(file);
}

async function downloadPDF() {
    if (typeof html2pdf !== 'function') {
        window.alert('PDF export is unavailable. Check your internet connection and reload the page.');
        return;
    }

    const element = document.getElementById('page-render');
    const format = document.getElementById('pageSizeSelect').value;
    const orientation = document.getElementById('pageOrientation').value;
    const options = {
        margin: 0,
        filename: 'EduCover_Pro.pdf',
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, scrollY: 0 },
        jsPDF: { unit: 'mm', format, orientation },
        pagebreak: { mode: ['css'] }
    };

    document.body.classList.add('pdf-export');
    try {
        await html2pdf().from(element).set(options).save();
    } catch (error) {
        console.error('PDF export failed:', error);
        window.alert('The PDF could not be generated. Please try again.');
    } finally {
        document.body.classList.remove('pdf-export');
    }
}

document.getElementById('pageSizeSelect').addEventListener('change', setPageDimensions);
document.getElementById('pageOrientation').addEventListener('change', setPageDimensions);
document.getElementById('in-uni').addEventListener('input', () => updateView('uni'));
document.getElementById('in-label-type').addEventListener('change', updateLabelType);
document.getElementById('custom-label-type').addEventListener('input', updateLabelType);
document.getElementById('submissionMode').addEventListener('change', updateSubmissionMode);
document.getElementById('in-me').addEventListener('input', () => updateView('me'));
document.getElementById('in-student-id').addEventListener('input', updateSingleSubmission);
document.getElementById('in-sub-dept').addEventListener('input', updateSingleSubmission);
document.getElementById('include-sub-dept').addEventListener('change', updateSingleSubmission);
document.getElementById('include-sub-signature').addEventListener('change', updateSingleSubmission);
document.getElementById('singleSubmissionLayout').addEventListener('change', updateSingleSubmission);
document.getElementById('hideSettings').addEventListener('click', () => setSettingsPanelVisible(false));
document.getElementById('showSettings').addEventListener('click', () => setSettingsPanelVisible(true));
document.getElementById('themeToggle').addEventListener('click', toggleTheme);
document.getElementById('logoSize').addEventListener('input', event => resizeLogo(event.target.value));
document.getElementById('gap-label').addEventListener('input', () => applySpacing('label', document.getElementById('out-label-box')));
document.getElementById('gap-table').addEventListener('input', () => applySpacing('table', document.getElementById('table-render')));
document.getElementById('logoIn').addEventListener('change', handleLogoUpload);
document.getElementById('addMember').addEventListener('click', addMember);
document.getElementById('addColumn').addEventListener('click', addMemberColumn);
document.getElementById('downloadPdf').addEventListener('click', downloadPDF);

document.querySelectorAll('.style-tools').forEach(tools => {
    const id = tools.dataset.styleFor;
    tools.querySelectorAll('select, input').forEach(control => {
        control.addEventListener('input', () => updateView(id));
        control.addEventListener('change', () => updateView(id));
    });
    const bold = document.getElementById(`b-${id}`);
    bold.addEventListener('click', () => toggleBold(id));
    ['left', 'center', 'right'].forEach(align => {
        document.getElementById(`al-${id}-${align}`).addEventListener('click', () => setAlign(id, align));
    });
});

setPageDimensions();
renderMemberHeaders();
updateSingleSubmission();
addMember();
