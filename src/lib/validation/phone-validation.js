const COUNTRY_PHONE_LENGTHS = {
  Afghanistan: 9,
  Albania: 9,
  Algeria: 9,
  Andorra: 6,
  Angola: 9,
  "Antigua and Barbuda": 7,
  Argentina: 10,
  Armenia: 8,
  Australia: 9,
  Austria: 10,
  Azerbaijan: 9,
  Bahamas: 7,
  Bahrain: 8,
  Bangladesh: 10,
  Barbados: 7,
  Belarus: 9,
  Belgium: 9,
  Belize: 7,
  Benin: 8,
  Bhutan: 8,
  Bolivia: 8,
  "Bosnia and Herzegovina": 8,
  Botswana: 8,
  Brazil: 11,
  Brunei: 7,
  Bulgaria: 9,
  "Burkina Faso": 8,
  Burundi: 8,
  Cambodia: 9,
  Cameroon: 9,
  Canada: 10,
  "Cape Verde": 7,
  "Central African Republic": 8,
  Chad: 8,
  Chile: 9,
  China: 11,
  Colombia: 10,
  Comoros: 7,
  Congo: 9,
  "Costa Rica": 8,
  Croatia: 9,
  Cuba: 8,
  Cyprus: 8,
  "Czech Republic": 9,
  Denmark: 8,
  Djibouti: 8,
  Dominica: 7,
  "Dominican Republic": 7,
  Ecuador: 9,
  Egypt: 10,
  "El Salvador": 8,
  "Equatorial Guinea": 9,
  Eritrea: 7,
  Estonia: 8,
  Eswatini: 8,
  Ethiopia: 9,
  Fiji: 7,
  Finland: 9,
  France: 9,
  Gabon: 7,
  Gambia: 7,
  Georgia: 9,
  Germany: 11,
  Ghana: 9,
  Greece: 10,
  Grenada: 7,
  Guatemala: 8,
  Guinea: 9,
  "Guinea-Bissau": 7,
  Guyana: 7,
  Haiti: 8,
  Honduras: 8,
  Hungary: 9,
  Iceland: 7,
  India: 10,
  Indonesia: 11,
  Iran: 10,
  Iraq: 10,
  Ireland: 9,
  Italy: 10,
  Jamaica: 7,
  Japan: 10,
  Jordan: 9,
  Kazakhstan: 10,
  Kenya: 9,
  Kiribati: 5,
  Kuwait: 8,
  Kyrgyzstan: 9,
  Laos: 10,
  Latvia: 8,
  Lebanon: 8,
  Lesotho: 8,
  Liberia: 7,
  Libya: 9,
  Liechtenstein: 7,
  Lithuania: 8,
  Luxembourg: 9,
  Madagascar: 9,
  Malawi: 9,
  Malaysia: 9,
  Maldives: 7,
  Mali: 8,
  Malta: 8,
  "Marshall Islands": 7,
  Mauritania: 8,
  Mauritius: 7,
  Mexico: 10,
  Micronesia: 7,
  Moldova: 8,
  Monaco: 8,
  Mongolia: 8,
  Montenegro: 8,
  Morocco: 9,
  Mozambique: 9,
  Myanmar: 9,
  Namibia: 9,
  Nauru: 7,
  Nepal: 10,
  Netherlands: 9,
  "New Zealand": 9,
  Nicaragua: 8,
  Niger: 8,
  Nigeria: 10,
  "North Korea": 10,
  "North Macedonia": 8,
  Norway: 8,
  Oman: 8,
  Pakistan: 10,
  Palau: 7,
  Panama: 8,
  "Papua New Guinea": 8,
  Paraguay: 9,
  Peru: 9,
  Philippines: 10,
  Poland: 9,
  Portugal: 9,
  Qatar: 8,
  Romania: 9,
  Russia: 10,
  Rwanda: 9,
  "Saint Kitts and Nevis": 7,
  "Saint Lucia": 7,
  "Saint Vincent and the Grenadines": 7,
  Samoa: 7,
  "San Marino": 9,
  "Sao Tome and Principe": 7,
  "Saudi Arabia": 9,
  Senegal: 9,
  Serbia: 9,
  Seychelles: 7,
  "Sierra Leone": 8,
  Singapore: 8,
  Slovakia: 9,
  Slovenia: 8,
  "Solomon Islands": 7,
  Somalia: 8,
  "South Africa": 9,
  "South Korea": 10,
  "South Sudan": 9,
  Spain: 9,
  "Sri Lanka": 9,
  Sudan: 9,
  Suriname: 7,
  Sweden: 9,
  Switzerland: 9,
  Syria: 9,
  Taiwan: 9,
  Tajikistan: 9,
  Tanzania: 9,
  Thailand: 9,
  Togo: 8,
  Tonga: 5,
  "Trinidad and Tobago": 7,
  Tunisia: 8,
  Turkey: 10,
  Turkmenistan: 8,
  Tuvalu: 5,
  Uganda: 9,
  Ukraine: 9,
  "United Arab Emirates": 9,
  "United Kingdom": 10,
  "United States": 10,
  Uruguay: 8,
  Uzbekistan: 9,
  Vanuatu: 7,
  "Vatican City": 10,
  Venezuela: 10,
  Vietnam: 10,
  Yemen: 9,
  Zambia: 9,
  Zimbabwe: 9,
};

function normalizeDialCode(dialCode) {
  if (typeof dialCode !== "string") {
    return "";
  }
  const trimmed = dialCode.trim();
  if (!trimmed) {
    return "";
  }
  return trimmed.startsWith("+") ? trimmed : `+${trimmed}`;
}

function normalizePhoneNumber(phoneNumber) {
  if (phoneNumber === null || phoneNumber === undefined) {
    return "";
  }
  return String(phoneNumber).trim();
}

export function getCountryPhoneLength(countryName) {
  if (typeof countryName !== "string") {
    return null;
  }
  const normalized = countryName.trim();
  if (!normalized) {
    return null;
  }
  return COUNTRY_PHONE_LENGTHS[normalized] ?? null;
}

function buildLengthErrorMessage(countryName, requiredLength) {
  if (!requiredLength) {
    return "رقم الهاتف غير صحيح";
  }
  return `رقم الهاتف غير صحيح، يجب إدخال ${requiredLength} أرقام لبلد ${countryName}`;
}

export function validatePhoneNumberByCountryName(countryName, phoneNumber) {
  const normalizedCountry = typeof countryName === "string" ? countryName.trim() : "";
  const normalizedPhoneNumber = normalizePhoneNumber(phoneNumber);
  const requiredLength = getCountryPhoneLength(normalizedCountry);

  if (!normalizedCountry || !requiredLength) {
    return "رقم الهاتف غير صحيح";
  }

  if (!normalizedPhoneNumber || !/^\d+$/.test(normalizedPhoneNumber)) {
    return buildLengthErrorMessage(normalizedCountry, requiredLength);
  }

  if (normalizedPhoneNumber.length !== requiredLength) {
    return buildLengthErrorMessage(normalizedCountry, requiredLength);
  }

  return true;
}

export function buildInternationalPhoneNumber({ dialCode, phoneNumber } = {}) {
  const normalizedDialCode = normalizeDialCode(dialCode);
  const normalizedPhoneNumber = normalizePhoneNumber(phoneNumber);

  if (!normalizedDialCode || !normalizedPhoneNumber) {
    return "";
  }

  return `${normalizedDialCode}${normalizedPhoneNumber}`;
}
