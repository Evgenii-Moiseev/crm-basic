(() => {

  let clientsList = [];
  let filteredList = [];

  async function loadClientsList() {
    toggleInitialLoader();

    const response = await fetch('http://localhost:3000/api/clients');

    if (response.status === 200) {
      clientsList = await response.json();
      toggleInitialLoader();
    };
  };

  async function addClientToServer(newClient) {
    toggleModalLoader();

    const response = await fetch('http://localhost:3000/api/clients', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newClient)
    });

    if (response.status === 201) {
      toggleModalLoader();
    };

    return response;
  };

  async function editClient(id, newClient) {
    toggleModalLoader();

    const response = await fetch(`http://localhost:3000/api/clients/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newClient)
    });

    if (response.status === 200) {
      toggleModalLoader();
    };

    return response;
  };

  async function getClientDataFromServer(id, element) {
    toggleEditClientLoader(element);

    const response = await fetch(`http://localhost:3000/api/clients/${id}`);
    const result = response.status;
    let data = {};

    if (result === 200) {
      data = await response.json();
      toggleEditClientLoader(element);
    };

    return { result, data };
  };

  async function deleteClient(id) {
    const response = await fetch(`http://localhost:3000/api/clients/${id}`, {
      method: 'DELETE',
    });

    return response;
  };

  async function searchClientOnServer(string) {
    toggleTableLoader()
    const response = await fetch(`http://localhost:3000/api/clients?search=${string}`);

    if (response.status === 200) {
      filteredList = await response.json();
      toggleTableLoader();
      return filteredList;
    };
  };

  async function getResponseStatus(response, element) {
    const result = await response.json();
    const errorsArray = result.errors;

    switch (response.status) {
      case (200):
        onClose(element);
        break;

      case (201):
        onClose(element);
        break;

      case (404):
        appendAlert('Переданный в запросе метод не существует или запрашиваемый элемент не найден в базе данных');
        break;

      case (422):
        errorsArray.forEach((el) => {
          appendAlert(`${el.message}`)
        })
        break;

      default:
        appendAlert('Что-то пошло не так');
        break;
    };
  };

  function toggleInitialLoader() {
    const initialLoader = document.getElementById('loader');
    initialLoader.classList.toggle('visually-hidden');
  };

  function toggleTableLoader() {
    const tableLoader = document.getElementById('table-loader');
    tableLoader.classList.toggle('visually-hidden');
  };

  function toggleEditClientLoader(element) {
    element.classList.toggle('clients__btn-edit-loader');
  };

  function toggleModalLoader() {
    const modalLoader = document.getElementById('modal-loader');
    modalLoader.classList.toggle('visually-hidden');
  };

  function showModal(id) {
    const overlay = document.getElementById('overlay');
    const paddingOffset = window.innerWidth - document.documentElement.clientWidth + 'px';

    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = paddingOffset;

    const modalElement = document.getElementById(id);
    modalElement.classList.add('modal__element--show')
    overlay.classList.add('show');
  };

  function onClose(element) {
    element.remove();
    const overlay = document.getElementById('overlay');
    overlay.classList.remove('show');

    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
  };

  async function onSave(newClient, element) {
    const response = await addClientToServer(newClient);
    await getResponseStatus(response, element);
  };

  async function onEdit(id, newClient, element) {
    const response = await editClient(id, newClient);
    await getResponseStatus(response, element)
  };

  async function onDelete(client, element) {
    const response = await deleteClient(client.id);
    await getResponseStatus(response, element)
  };

  function getClientFullName(client) {
    const clientFullName = `${client.surname} ${client.name} ${client.lastName}`

    return clientFullName;
  };

  function getDateAndTime(string) {
    const dateObj = new Date(Date.parse(string));
    const day = dateObj.getDate().toString().padStart(2, '0');
    const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
    const year = dateObj.getFullYear();
    const hours = dateObj.getHours().toString().padStart(2, '0');
    const minutes = dateObj.getMinutes().toString().padStart(2, '0');

    const date = `${day}.${month}.${year}`;
    const time = `${hours}:${minutes}`;

    return {
      date,
      time
    };
  };

  function getDateAndTimeWrapper(string) {
    const wrapper = document.createElement('div');
    const dateWrapper = document.createElement('span');
    const timeWrapper = document.createElement('span');

    wrapper.classList.add('clients__date');

    dateWrapper.classList.add('clients__tbody');
    timeWrapper.classList.add('clients__tbody', 'clients__tbody--light');

    dateWrapper.textContent = getDateAndTime(string).date;
    timeWrapper.textContent = getDateAndTime(string).time;

    wrapper.append(dateWrapper, timeWrapper);

    return wrapper;
  };

  function renderClientContactIcon(contact) {
    const icon = document.createElement('img');
    let iconSrc = 'img/other.svg';

    switch (contact.type) {
      case 'Телефон':
        iconSrc = 'img/phone.svg';
        break;
      case 'Email':
        iconSrc = 'img/mail.svg';
        break;
      case 'Facebook':
        iconSrc = 'img/fb.svg';
        break;
      case 'Vk':
        iconSrc = 'img/vk.svg';
        break;
    };

    icon.classList.add('clients__contact-icon');
    icon.setAttribute('src', `${iconSrc}`);
    icon.setAttribute('data-bs-toggle', 'tooltip');
    icon.setAttribute('data-bs-placement', 'top');
    icon.setAttribute('data-bs-custom-class', 'custom-tooltip');
    icon.setAttribute('data-bs-title', `${contact.type}: ${contact.value}`);

    return icon
  };

  function renderClientContacts(contacts) {
    const contactsWrapper = document.createElement('div');
    contactsWrapper.classList.add('d-flex', 'flex-wrap', 'gap-2', 'p-1');
    contactsWrapper.style.maxWidth = '121px';

    const contactsAmount = document.createElement('button');
    contactsAmount.classList.add('button', 'clients__btn-contacts');

    if (contacts.length <= 5) {
      for (let i = 0; i < contacts.length; i++) {
        contactsWrapper.append(renderClientContactIcon(contacts[i]));
      };
    };

    if (contacts.length > 5) {
      for (let i = 0; i < 4; i++) {
        contactsWrapper.append(renderClientContactIcon(contacts[i]));

        contactsAmount.textContent = `+${contacts.length - 4}`;

        contactsAmount.onclick = () => {
          contactsAmount.remove();

          for (let i = 4; i < contacts.length; i++) {
            contactsWrapper.append(renderClientContactIcon(contacts[i]));
          };

          const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
          const tooltipList = [...tooltipTriggerList].map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl));
        };
      };

      contactsWrapper.append(contactsAmount);
    };

    return contactsWrapper
  };

  function getClientItem(client) {
    const tbody = document.getElementById('tbody');
    const row = document.createElement('tr');

    const cellID = document.createElement('th');
    const cellName = document.createElement('th');
    const cellCreatedAt = document.createElement('th');
    const cellUpdatedAt = document.createElement('th');
    const cellContacts = document.createElement('th');
    const cellActions = document.createElement('th');

    const buttonWrapper = document.createElement('div');
    const editButton = document.createElement('button');
    const deleteButton = document.createElement('button');
    const editButtonImg = document.createElement('div');
    const deleteButtonImg = document.createElement('img');
    const editButtonText = document.createElement('span');
    const deleteButtonText = document.createElement('span');

    deleteButtonImg.setAttribute('src', 'img/delete.svg');
    editButtonImg.style.marginRight = '2px';
    deleteButtonImg.style.marginRight = '2px';

    editButtonText.textContent = 'Изменить';
    deleteButtonText.textContent = 'Удалить';

    editButton.append(editButtonImg, editButtonText);
    deleteButton.append(deleteButtonImg, deleteButtonText);

    cellID.classList.add('clients__tbody', 'clients__thead', 'text-center');
    cellName.classList.add('clients__tbody', 'p-1');

    row.classList.add('align-middle', 'clients__row');

    buttonWrapper.classList.add('clients__action');
    editButton.classList.add('button', 'clients__btn-edit');
    editButtonImg.classList.add('clients__btn-edit-img');
    editButton.setAttribute('data-action', 'edit');
    deleteButton.classList.add('button', 'clients__btn-delete');

    buttonWrapper.append(editButton, deleteButton);

    cellID.textContent = client.id;
    cellName.textContent = getClientFullName(client);
    cellCreatedAt.append(getDateAndTimeWrapper(client.createdAt));
    cellUpdatedAt.append(getDateAndTimeWrapper(client.updatedAt));
    cellContacts.append(renderClientContacts(client.contacts));
    cellActions.append(buttonWrapper);

    editButton.onclick = async (e) => {

      let action = e.currentTarget.getAttribute('data-action');
      const clientCurrentData = (await getClientDataFromServer(client.id, editButtonImg));

      if (clientCurrentData.result === 200) {
        document.body.append(await createModalWithForm(action, clientCurrentData.data, { onSave, onClose, onEdit, onDelete }));
        showModal('modal-form');
      };

      const elements = document.querySelectorAll('.js-choice');
      elements.forEach((element) => {
        const choices = new Choices(element, {
          searchEnabled: false,
          itemSelectText: '',
        });
      });
    };

    deleteButton.onclick = async () => {
      document.body.append(await createDeleteModal(client, { onClose, onDelete }));
      showModal('modal-confirm');
    };

    tbody.append(row);

    row.append(cellID, cellName, cellCreatedAt, cellUpdatedAt, cellContacts, cellActions);
  };

  function renderClientsTable(clientsArray) {
    const table = document.getElementById('tbody');
    table.innerHTML = '';

    for (const client of clientsArray) {
      getClientItem(client);
    }

    const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    const tooltipList = [...tooltipTriggerList].map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl));
  };

  function sortClients(arr, prop, dir) {
    return arr.slice().sort((a, b) => (!dir ? a[prop] < b[prop] : a[prop] > b[prop]) ? -1 : 1);
  };

  function addClientContact() {
    const addContactInputGroup = document.createElement('div');
    const selectContactType = document.createElement('select');
    const deleteContactButton = document.createElement('button');
    const deleteContactButtonImg = document.createElement('div');
    const contactTypePhone = document.createElement('option');
    const contactTypeEmail = document.createElement('option');
    const contactTypeFacebook = document.createElement('option');
    const contactTypeVk = document.createElement('option');
    const contactTypeAnother = document.createElement('option');
    const addContactInput = document.createElement('input');

    selectContactType.setAttribute('name', 'contact_type')
    contactTypePhone.setAttribute('value', 'Телефон');
    contactTypeEmail.setAttribute('value', 'Email');
    contactTypeFacebook.setAttribute('value', 'Facebook');
    contactTypeVk.setAttribute('value', 'Vk');
    contactTypeAnother.setAttribute('value', 'Другое');

    contactTypePhone.textContent = 'Телефон';
    contactTypeEmail.textContent = 'Email';
    contactTypeFacebook.textContent = 'Facebook';
    contactTypeVk.textContent = 'VK';
    contactTypeAnother.textContent = 'Другое';

    selectContactType.classList.add('js-choice');
    deleteContactButton.classList.add('button', 'modal__delete-contact-btn');
    deleteContactButtonImg.classList.add('modal__delete-contact-img');
    deleteContactButton.append(deleteContactButtonImg);
    addContactInputGroup.classList.add('input-group');
    addContactInput.classList.add('form-control', 'modal__input-contact');
    addContactInput.setAttribute('name', 'contact_value');
    deleteContactButton.setAttribute('type', 'button');
    addContactInput.setAttribute('placeholder', 'Введите данные контакта');

    deleteContactButton.style.display = 'none';
    addContactInput.style.borderRight = '1px solid #C8C5D1';

    addContactInput.oninput = () => {
      deleteContactButton.style.display = 'block';
      addContactInput.style.borderRight = 'none'

      if (!addContactInput.value) {
        deleteContactButton.style.display = 'none';
        addContactInput.style.borderRight = '1px solid #C8C5D1';
      };
    };

    deleteContactButton.onclick = (e) => {
      e.preventDefault();
      const addContactButton = document.getElementById('addContactButton');
      const inputContactWrapper = document.getElementById('contact-wrapper');
      const contactsNumber = document.getElementsByName('contact_value');

      switch (contactsNumber.length) {
        case 1:
          addContactInputGroup.remove();
          inputContactWrapper.classList.remove('modal__add-input');
          addContactButton.classList.remove('mb-3');
          break;

        case 10:
          addContactButton.style.display = '';
          addContactInputGroup.remove();
          break;

        default:
          addContactInputGroup.remove();
          break;
      };
    };

    selectContactType.append(contactTypePhone, contactTypeEmail, contactTypeFacebook, contactTypeVk, contactTypeAnother);

    addContactInputGroup.append(selectContactType, addContactInput, deleteContactButton);

    return { addContactInputGroup, selectContactType, addContactInput }
  };

  function getClientContactsList(form) {
    const contactsList = [];
    const contactValueList = form.elements.contact_value;
    const valueArray = [];

    const contactTypeList = form.elements.contact_type;
    const typeArray = [];

    if (Array.from(contactValueList).length > 1) {

      contactValueList.forEach(element => {
        valueArray.push(element.value);
      });

      Array.from(contactTypeList).forEach(element => {
        typeArray.push(element.value);
      });

    } else {
      valueArray.push(contactValueList.value);
      typeArray.push(contactTypeList.value);
    };

    for (let i = 0; i < valueArray.length; i++) {
      let contactObj = {
        type: typeArray[i],
        value: valueArray[i]
      };

      contactsList.push(contactObj)
    };

    return contactsList
  };

  function editCase(string) {
    let lowerString = string.toLowerCase();
    let firstLetter = lowerString[0];
    let editedString = lowerString.replace(lowerString[0], firstLetter.toUpperCase());

    return editedString;
  };

  function isValidName(name) {
    const pattern = /^[а-яА-Я]+$/;

    return pattern.test(name);
  };

  function appendAlert(message) {
    const modalAlertWrapper = document.getElementById('alert-wrapper');
    const alert = document.createElement('p');
    alert.classList.add('alert');
    alert.textContent = `${message}`;
    modalAlertWrapper.append(alert);
  };

  function getClientDataFromModal(modalForm, surNameInput, nameInput, lastNameInput) {
    const searchForm = document.getElementById('search-form');
    searchForm.reset();

    const modalAlertWrapper = document.getElementById('alert-wrapper');
    modalAlertWrapper.innerHTML = '';

    const newClient = {
      name: '',
      surname: '',
      lastName: '',
      contacts: [],
    };

    if (!surNameInput.value.trim()) {
      appendAlert('Заполните поле "Фамилия"');
      surNameInput.classList.add('input__alert');
    } else {
      newClient.surname = editCase(surNameInput.value.trim());
    };

    if (newClient.surname && !isValidName(newClient.surname)) {
      appendAlert('Поле "Фамилия" может содержать только буквы на кириллице');
      surNameInput.classList.add('input__alert');
    };

    if (!nameInput.value.trim()) {
      appendAlert('Заполните поле "Имя"');
      nameInput.classList.add('input__alert');
    } else {
      newClient.name = editCase(nameInput.value.trim());
    };

    if (newClient.name && !isValidName(newClient.name)) {
      appendAlert('Поле "Имя" может содержать только буквы на кириллице');
      nameInput.classList.add('input__alert');
    };

    if (lastNameInput.value.trim()) {
      newClient.lastName = editCase(lastNameInput.value.trim());
    };

    if (newClient.lastName && !isValidName(newClient.lastName)) {
      appendAlert('Поле "Отчество" может содержать только буквы на кириллице');
      lastNameInput.classList.add('input__alert');
    };

    if (!modalForm.elements.contact_value) {
      appendAlert('Добавьте не менее одного контакта клиента')
    };

    if (modalForm.elements.contact_value) {
      newClient.contacts = getClientContactsList(modalForm);
    };

    const isAnyEmptyValue = (element) => element.value === '';

    if (newClient.contacts.some(isAnyEmptyValue)) {
      appendAlert('Контакты клиента должны быть заполнены')
    };

    return newClient
  };

  async function createModalWithForm(action, client, { onSave, onClose, onEdit, onDelete }) {
    const overlay = document.getElementById('overlay')

    const modalElement = document.createElement('div');
    const modalContent = document.createElement('div');
    const modalHeader = document.createElement('div');
    const modalTitle = document.createElement('h2');
    const modalCloseBtn = document.createElement('button');
    const modalBody = document.createElement('div');
    const modalFooter = document.createElement('div');
    const modalAlertWrapper = document.createElement('div');
    const modalLoader = document.createElement('div');

    modalElement.setAttribute('id', 'modal-form');
    modalElement.classList.add('modal__element');

    const titleClientId = document.createElement('span');
    titleClientId.classList.add('clients__thead', 'ps-2');
    titleClientId.textContent = `ID: ${client.id}`;

    const modalForm = document.createElement('form');
    modalForm.setAttribute('id', 'client-form');
    const inputFullNameWrapper = document.createElement('div');

    const surNameWrapper = document.createElement('div');
    const surNameInput = document.createElement('input');
    const surNameLabel = document.createElement('label');
    const surNameLabelText = document.createElement('span');
    const labelSymbol = document.createElement('span');

    const nameWrapper = document.createElement('div');
    const nameInput = document.createElement('input');
    const nameLabel = document.createElement('label');
    const nameLabelText = document.createElement('span');

    const lastNameWrapper = document.createElement('div');
    const lastNameInput = document.createElement('input');
    const lastNameLabel = document.createElement('label');

    surNameLabel.classList.add('custom__input-label');
    nameLabel.classList.add('custom__input-label');
    lastNameLabel.classList.add('custom__input-label');
    labelSymbol.classList.add('custom__input-symbol');

    inputFullNameWrapper.classList.add('d-flex', 'flex-column', 'gap-3', 'mb-3')

    surNameWrapper.classList.add('form-floating');
    nameWrapper.classList.add('form-floating');
    lastNameWrapper.classList.add('form-floating');

    surNameInput.classList.add('form-control', 'custom__input-name');
    nameInput.classList.add('form-control', 'custom__input-name');
    lastNameInput.classList.add('form-control', 'custom__input-name');

    surNameInput.setAttribute('type', 'text');
    surNameInput.setAttribute('placeholder', 'Фамилия*');
    nameInput.setAttribute('type', 'text');
    nameInput.setAttribute('placeholder', 'Имя*');
    lastNameInput.setAttribute('type', 'text');
    lastNameInput.setAttribute('placeholder', 'Отчество');

    surNameInput.setAttribute('id', 'addSurName');
    nameInput.setAttribute('id', 'addName');
    lastNameInput.setAttribute('id', 'addLastName');

    surNameLabel.setAttribute('for', 'addSurName');
    nameLabel.setAttribute('for', 'addName');
    lastNameLabel.setAttribute('for', 'addLastName');

    surNameLabelText.textContent = 'Фамилия';
    nameLabelText.textContent = 'Имя';
    lastNameLabel.textContent = 'Отчество';
    labelSymbol.textContent = '*';

    const copyLabelSymbol = labelSymbol.cloneNode(true);

    surNameLabel.append(surNameLabelText, labelSymbol);
    nameLabel.append(nameLabelText, copyLabelSymbol);

    surNameWrapper.append(surNameInput, surNameLabel);
    nameWrapper.append(nameInput, nameLabel);
    lastNameWrapper.append(lastNameInput, lastNameLabel);

    const addContactWrapper = document.createElement('div');
    const addContactButton = document.createElement('button');
    const addContactButtonImg = document.createElement('div');
    const addContactButtonText = document.createElement('span');
    const inputContactWrapper = document.createElement('div');

    addContactWrapper.classList.add('d-flex', 'flex-column', 'modal__add-contact');
    inputContactWrapper.classList.add('d-flex', 'flex-column', 'gap-3');
    inputContactWrapper.setAttribute('id', 'contact-wrapper');
    addContactButtonText.textContent = 'Добавить контакт';
    addContactButtonImg.classList.add('modal__add-img')
    addContactButton.classList.add('button', 'modal__add-btn');
    addContactButton.setAttribute('id', 'addContactButton');
    addContactButton.setAttribute('type', 'button');
    addContactButtonImg.style.marginRight = '4px';

    addContactButton.append(addContactButtonImg, addContactButtonText);

    const modalButtonWrapper = document.createElement('div');
    const formSaveBtn = document.createElement('button');
    const formCancelBtn = document.createElement('button');

    modalButtonWrapper.classList.add('d-flex', 'flex-column', 'align-items-center', 'gap-1');

    formSaveBtn.classList.add('button', 'modal__save-btn');
    formSaveBtn.setAttribute('type', 'button');
    formSaveBtn.setAttribute('form', 'client-form');
    formSaveBtn.textContent = 'Сохранить';

    formCancelBtn.classList.add('button', 'modal__cancel-btn');

    inputFullNameWrapper.append(surNameWrapper, nameWrapper, lastNameWrapper);
    addContactWrapper.append(inputContactWrapper, addContactButton);
    modalButtonWrapper.append(formSaveBtn, formCancelBtn);
    modalFooter.append(modalAlertWrapper, modalButtonWrapper);

    modalForm.append(inputFullNameWrapper, addContactWrapper, modalFooter);

    overlay.setAttribute('id', 'overlay');

    modalContent.classList.add('modal__content');
    modalHeader.classList.add('modal__header');
    modalBody.classList.add('modal__body');
    modalFooter.classList.add('modal__footer');
    modalAlertWrapper.classList.add('modal__alert');
    modalTitle.classList.add('modal__title');
    modalCloseBtn.classList.add('modal__close-btn');
    modalLoader.classList.add('modal__loader', 'visually-hidden');

    modalAlertWrapper.setAttribute('id', 'alert-wrapper');
    modalLoader.setAttribute('id', 'modal-loader');

    modalCloseBtn.onclick = (e) => {
      e.preventDefault();
      onClose(modalElement);
    };

    modalForm.addEventListener('submit', (e) => {
      e.preventDefault();
    });

    switch (action) {

      case ('add'):

        modalTitle.textContent = 'Новый клиент';
        formCancelBtn.textContent = 'Отмена';

        formCancelBtn.onclick = (e) => {
          e.preventDefault();
          onClose(modalElement);
        };

        formSaveBtn.onclick = async (e) => {
          e.preventDefault();

          const newClient = getClientDataFromModal(modalForm, surNameInput, nameInput, lastNameInput);
          const isAnyAlert = document.querySelector('.alert');

          if (!isAnyAlert) {
            await onSave(newClient, modalElement);
            await loadClientsList();
            renderClientsTable(clientsList);
          };
        };
        break;

      case ('edit'):

        modalTitle.textContent = 'Изменить данные';
        modalTitle.classList.add('me-3');
        modalTitle.append(titleClientId);

        surNameInput.value = client.surname;
        nameInput.value = client.name;
        lastNameInput.value = client.lastName;

        inputContactWrapper.classList.add('modal__add-input');
        addContactButton.classList.add('mb-3');

        for (const contact of client.contacts) {
          const contactElement = addClientContact();
          contactElement.selectContactType.value = contact.type;
          contactElement.addContactInput.value = contact.value;
          inputContactWrapper.append(contactElement.addContactInputGroup);
        };

        formCancelBtn.textContent = 'Удалить клиента';

        formCancelBtn.onclick = async (e) => {
          e.preventDefault();
          onClose(modalElement);
          document.body.append(await createDeleteModal(client, { onClose, onDelete }));
          showModal('modal-confirm');
        };

        formSaveBtn.onclick = async (e) => {
          e.preventDefault();

          const newClient = getClientDataFromModal(modalForm, surNameInput, nameInput, lastNameInput);
          const isAnyAlert = document.querySelector('.alert');

          if (!isAnyAlert) {
            await onEdit(client.id, newClient, modalElement);
            await loadClientsList();
            renderClientsTable(clientsList);
          };
        };
        break;
    };

    addContactButton.onclick = (e) => {
      e.preventDefault();

      inputContactWrapper.classList.add('modal__add-input');
      addContactButton.classList.add('mb-3');
      const contactsNumber = document.getElementsByName('contact_value');
      const newContactElement = addClientContact();

      switch (contactsNumber.length) {
        case 9:
          inputContactWrapper.append(newContactElement.addContactInputGroup);
          addContactButton.style.display = 'none';
          break;

        default:
          inputContactWrapper.append(newContactElement.addContactInputGroup);
          break;
      };

      const element = inputContactWrapper.querySelector('.input-group:last-of-type .js-choice');
      const choices = new Choices(element, {
        searchEnabled: false,
        itemSelectText: '',
      });
    };

    overlay.onclick = () => {
      onClose(modalElement);
    };

    surNameInput.oninput = () => {
      if (surNameInput.classList.contains('input__alert')) {
        surNameInput.classList.remove('input__alert');
      };
    };

    nameInput.oninput = () => {
      if (nameInput.classList.contains('input__alert')) {
        nameInput.classList.remove('input__alert');
      };
    };

    lastNameInput.oninput = () => {
      if (lastNameInput.classList.contains('input__alert')) {
        lastNameInput.classList.remove('input__alert');
      };
    };

    modalElement.append(modalLoader, modalContent);
    modalContent.append(modalHeader, modalBody, modalFooter);
    modalHeader.append(modalTitle, modalCloseBtn);
    modalBody.append(modalForm);

    return modalElement
  };

  async function createDeleteModal(client, { onClose, onDelete }) {
    const overlay = document.getElementById('overlay');

    const modalConfirmElement = document.createElement('div');
    const modalConfirmContent = document.createElement('div');
    const modalConfirmHeader = document.createElement('div');
    const modalConfirmTitle = document.createElement('h2');
    const modalConfirmCloseBtn = document.createElement('button');
    const modalConfirmText = document.createElement('p');
    const modalConfirmBody = document.createElement('div');
    const modalConfirmFooter = document.createElement('div');
    const modalAlertWrapper = document.createElement('div');

    modalConfirmElement.setAttribute('id', 'modal-confirm');
    modalConfirmElement.classList.add('modal__element');

    modalConfirmContent.classList.add('modal__content');
    modalConfirmHeader.classList.add('modal__header', 'justify-content-center');
    modalConfirmBody.classList.add('modal__body');
    modalConfirmFooter.classList.add('modal__footer');
    modalConfirmTitle.classList.add('modal__delete-title');
    modalConfirmTitle.textContent = 'Удалить клиента';

    modalConfirmCloseBtn.classList.add('modal__close-btn');

    modalConfirmText.textContent = 'Вы действительно хотите удалить данного клиента?';
    modalConfirmText.style.maxWidth = '275px';
    modalConfirmText.classList.add('text-center', 'mx-auto', 'mb-0');

    const confirmButtonWrapper = document.createElement('div');
    const confirmDeleteBtn = document.createElement('button');
    const confirmCancelBtn = document.createElement('button');

    confirmDeleteBtn.classList.add('button', 'modal__save-btn');
    confirmDeleteBtn.setAttribute('type', 'button');
    confirmDeleteBtn.setAttribute('form', 'client-form');
    confirmDeleteBtn.textContent = 'Удалить';

    confirmCancelBtn.classList.add('button', 'modal__cancel-btn');
    confirmCancelBtn.textContent = 'Отмена';

    confirmButtonWrapper.classList.add('d-flex', 'flex-column', 'align-items-center', 'gap-1');
    confirmButtonWrapper.append(confirmDeleteBtn, confirmCancelBtn);

    modalAlertWrapper.classList.add('modal__alert');
    modalAlertWrapper.setAttribute('id', 'alert-wrapper');

    modalConfirmCloseBtn.onclick = () => {
      onClose(modalConfirmElement);
    };

    confirmCancelBtn.onclick = () => {
      onClose(modalConfirmElement);
    };

    confirmDeleteBtn.onclick = async () => {

      const searchForm = document.getElementById('search-form');
      searchForm.reset();

      const modalAlertWrapper = document.getElementById('alert-wrapper');
      modalAlertWrapper.innerHTML = '';

      await onDelete(client, modalConfirmElement)
      await loadClientsList();
      renderClientsTable(clientsList);
    };

    overlay.onclick = () => {
      onClose(modalConfirmElement);
    };

    modalConfirmHeader.append(modalConfirmTitle, modalConfirmCloseBtn);
    modalConfirmBody.append(modalConfirmText);
    modalConfirmFooter.append(modalAlertWrapper, confirmButtonWrapper);
    modalConfirmContent.append(modalConfirmHeader, modalConfirmBody, modalConfirmFooter);
    modalConfirmElement.append(modalConfirmContent);

    return modalConfirmElement;
  };

  document.addEventListener('DOMContentLoaded', async () => {
    const theadID = document.getElementById('thead-id');
    const theadName = document.getElementById('thead-name');
    const theadCreated = document.getElementById('thead-created');
    const theadUpdated = document.getElementById('thead-updated');
    const addButton = document.getElementById('add-button');
    const searchInput = document.getElementById('search-input');

    let dirID = false;
    let dirName = false;
    let dirCreated = false;
    let dirUpdated = false;

    await loadClientsList();

    renderClientsTable(sortClients(clientsList, 'id', dirID));

    theadID.classList.add('sort__active', 'sort__asc');

    searchInput.oninput = async () => {
      searchRequest = searchInput.value;
      setTimeout(renderClientsTable, 300, await searchClientOnServer(searchRequest));
    };

    addButton.setAttribute('data-action', 'add');

    addButton.onclick = async (e) => {
      let action = e.currentTarget.getAttribute('data-action');
      let client = {};
      document.body.append(await createModalWithForm(action, client, { onSave, onClose, onEdit, onDelete }));
      showModal('modal-form');
    };

    theadID.onclick = () => {
      let headers = [theadName, theadCreated, theadUpdated];
      headers.forEach(el => el.classList.remove('sort__active', 'sort__asc'));

      switch (theadID.classList.contains('sort__active')) {
        case true:
          dirID = !dirID;
          theadID.classList.toggle('sort__asc');
          break;

        case false:
          dirID = false;
          theadID.classList.add('sort__active');
          theadID.classList.toggle('sort__asc');
          break;
      };

      !searchInput.value
        ? renderClientsTable(sortClients(clientsList, 'id', dirID))
        : renderClientsTable(sortClients(filteredList, 'id', dirID))
    };

    theadName.onclick = () => {
      const newClientList = clientsList.map((item) => {
        item['fullName'] = getClientFullName(item);
        return item;
      });

      const newFilteredList = filteredList.map((item) => {
        item['fullName'] = getClientFullName(item);
        return item;
      });

      let headers = [theadID, theadCreated, theadUpdated];
      headers.forEach(el => el.classList.remove('sort__active', 'sort__asc'));

      switch (theadName.classList.contains('sort__active')) {
        case true:
          dirName = !dirName;
          theadName.classList.toggle('sort__asc');
          break;

        case false:
          dirName = false;
          theadName.classList.add('sort__active');
          theadName.classList.toggle('sort__asc');
          break;
      };

      !searchInput.value
        ? renderClientsTable(sortClients(newClientList, 'fullName', dirName))
        : renderClientsTable(sortClients(newFilteredList, 'fullName', dirName))
    };

    theadCreated.onclick = () => {
      let headers = [theadID, theadName, theadUpdated];
      headers.forEach(el => el.classList.remove('sort__active', 'sort__asc'));

      switch (theadCreated.classList.contains('sort__active')) {
        case true:
          dirCreated = !dirCreated;
          theadCreated.classList.toggle('sort__asc');
          break;

        case false:
          dirCreated = false;
          theadCreated.classList.add('sort__active');
          theadCreated.classList.toggle('sort__asc');
          break;
      };

      !searchInput.value
        ? renderClientsTable(sortClients(clientsList, 'createdAt', dirCreated))
        : renderClientsTable(sortClients(filteredList, 'createdAt', dirCreated))
    };

    theadUpdated.onclick = () => {

      let headers = [theadID, theadName, theadCreated];
      headers.forEach(el => el.classList.remove('sort__active', 'sort__asc'));

      switch (theadUpdated.classList.contains('sort__active')) {
        case true:
          dirUpdated = !dirUpdated;
          theadUpdated.classList.toggle('sort__asc');
          break;

        case false:
          dirUpdated = false;
          theadUpdated.classList.add('sort__active');
          theadUpdated.classList.toggle('sort__asc');
          break;
      };

      !searchInput.value
        ? renderClientsTable(sortClients(clientsList, 'updatedAt', dirUpdated))
        : renderClientsTable(sortClients(filteredList, 'updatedAt', dirUpdated))
    };
  });
})();
