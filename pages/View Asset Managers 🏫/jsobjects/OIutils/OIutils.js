export default {
	initialize: () => {
		storeValue('companyIndex', 0);
		storeValue('currentPage', 1);
		storeValue('itemsPerPage', 50);
	},

	signOut: async () => {
		clearStore('token', null).then(() => navigateTo('Login'));
	},

	userToken: async () => {
		const token = appsmith.store.token;
		return jsonwebtoken.decode(token, 'secret');
	},

	getCompanies: async () => {
		const companies = await fetchCompanies.run();
		const industry = sel_industry.selectedOptionValue;
		const region = sel_region.selectedOptionValue;
		const revenue = sel_revenue.selectedOptionValue;
		const employees = sel_employees.selectedOptionValue;
		const searchTerm = txt_search.text;

		let filteredCompanies = companies;

		// Filter by industry
		if (industry) {
			filteredCompanies = filteredCompanies.filter(c => c.industry === industry);
		}

		// Filter by region
		if (region) {
			filteredCompanies = filteredCompanies.filter(c => c.region === region);
		}

		// Filter by revenue
		if (revenue) {
			filteredCompanies = filteredCompanies.filter(c => c.revenue_estimate === revenue);
		}

		// Filter by employee count
		if (employees) {
			filteredCompanies = filteredCompanies.filter(c => c.employee_count_estimate === employees);
		}

		// Search by company name, contact name, or email
		if (searchTerm) {
			const searchLower = searchTerm.toLowerCase();
			filteredCompanies = filteredCompanies.filter(c => 
				c.name?.toLowerCase().includes(searchLower) ||
				`${c.first_name} ${c.last_name}`.toLowerCase().includes(searchLower) ||
				c.email?.toLowerCase().includes(searchLower) ||
				c.city?.toLowerCase().includes(searchLower)
			);
		}

		return filteredCompanies.map(c => {
			return {
				Id: c.id,
				CompanyName: c.name,
				Industry: c.industry,
				Revenue: c.revenue_estimate,
				Employees: c.employee_count_estimate,
				Website: c.url,
				Address: c.address,
				City: c.city,
				Region: c.region,
				ZipCode: c.zip,
				Phone: c.phone,
				Fax: c.fax,
				ContactTitle: c.contact_title,
				ContactFirstName: c.first_name,
				ContactLastName: c.last_name,
				ContactFullName: `${c.first_name || ''} ${c.last_name || ''}`.trim(),
				Email: c.email,
				NAICS: c.naics,
				SICCode: c.sic_code,
				CreatedAt: c.created_at,
				HasEmail: c.email && c.email.trim() !== '',
				HasPhone: c.phone && c.phone.trim() !== '',
				HasWebsite: c.url && c.url.trim() !== '',
			}
		})
	},

	getCompanyDetails: (companyId) => {
		const companies = fetchCompanies.data;
		return companies.find(c => c.id === companyId);
	},

	getContactInfo: () => {
		const selectedCompany = tbl_companies.selectedRow;
		if (!selectedCompany) return null;

		return {
			companyName: selectedCompany.CompanyName,
			contactName: selectedCompany.ContactFullName,
			contactTitle: selectedCompany.ContactTitle,
			email: selectedCompany.Email,
			phone: selectedCompany.Phone,
			address: selectedCompany.Address,
			city: selectedCompany.City,
			region: selectedCompany.Region,
			zipCode: selectedCompany.ZipCode,
			website: selectedCompany.Website,
		}
	},

	returnIndustryColor: (industry) => {
		const colors = {
			'Technology': 'RGB(0, 123, 255)',
			'Healthcare': 'RGB(40, 167, 69)',
			'Finance': 'RGB(255, 193, 7)',
			'Manufacturing': 'RGB(108, 117, 125)',
			'Retail': 'RGB(220, 53, 69)',
			'Education': 'RGB(23, 162, 184)',
			'Real Estate': 'RGB(102, 16, 242)',
			'Legal': 'RGB(253, 126, 20)',
			'Consulting': 'RGB(111, 66, 193)',
			'Media': 'RGB(220, 53, 69)',
		};
		return colors[industry] || 'RGB(108, 117, 125)';
	},

	companySizeColor: (employeeCount) => {
		if (employeeCount?.includes('1 To 4') || employeeCount?.includes('5 To 9')) {
			return 'RGB(40, 167, 69)' // Green for small
		}
		if (employeeCount?.includes('10 To 19') || employeeCount?.includes('20 To 49')) {
			return 'RGB(255, 193, 7)' // Yellow for medium
		}
		if (employeeCount?.includes('50 To 99') || employeeCount?.includes('100 To 249')) {
			return 'RGB(253, 126, 20)' // Orange for large
		}
		if (employeeCount?.includes('250 To 499') || employeeCount?.includes('500 To 999') || employeeCount?.includes('1000+')) {
			return 'RGB(220, 53, 69)' // Red for enterprise
		}
		return 'RGB(108, 117, 125)'; // Default gray
	},

	revenueColor: (revenue) => {
		if (revenue?.includes('Less Than $500,000')) {
			return 'RGB(40, 167, 69)' // Green
		}
		if (revenue?.includes('$500,000 To 1 Million') || revenue?.includes('$1 To 2.5 Million')) {
			return 'RGB(255, 193, 7)' // Yellow
		}
		if (revenue?.includes('$2.5 To 5 Million') || revenue?.includes('$5 To 10 Million')) {
			return 'RGB(253, 126, 20)' // Orange
		}
		if (revenue?.includes('$10 To 25 Million') || revenue?.includes('$25 To 50 Million') || revenue?.includes('$50+ Million')) {
			return 'RGB(220, 53, 69)' // Red
		}
		return 'RGB(108, 117, 125)'; // Default gray
	},

	getAnalytics: async () => {
		const companies = await fetchCompanies.run();
		
		// Industry breakdown
		const industryStats = {};
		companies.forEach(c => {
			if (c.industry) {
				industryStats[c.industry] = (industryStats[c.industry] || 0) + 1;
			}
		});

		// Regional breakdown
		const regionStats = {};
		companies.forEach(c => {
			if (c.region) {
				regionStats[c.region] = (regionStats[c.region] || 0) + 1;
			}
		});

		// Revenue breakdown
		const revenueStats = {};
		companies.forEach(c => {
			if (c.revenue_estimate) {
				revenueStats[c.revenue_estimate] = (revenueStats[c.revenue_estimate] || 0) + 1;
			}
		});

		// Employee size breakdown
		const employeeStats = {};
		companies.forEach(c => {
			if (c.employee_count_estimate) {
				employeeStats[c.employee_count_estimate] = (employeeStats[c.employee_count_estimate] || 0) + 1;
			}
		});

		// Contact completeness
		const withEmail = companies.filter(c => c.email && c.email.trim() !== '').length;
		const withPhone = companies.filter(c => c.phone && c.phone.trim() !== '').length;
		const withWebsite = companies.filter(c => c.url && c.url.trim() !== '').length;

		return {
			totalCompanies: companies.length,
			withEmail: withEmail,
			withPhone: withPhone,
			withWebsite: withWebsite,
			emailPercentage: ((withEmail / companies.length) * 100).toFixed(1),
			phonePercentage: ((withPhone / companies.length) * 100).toFixed(1),
			websitePercentage: ((withWebsite / companies.length) * 100).toFixed(1),
			industryStats: Object.entries(industryStats)
				.sort(([,a], [,b]) => b - a)
				.slice(0, 10)
				.map(([industry, count]) => ({ industry, count })),
			regionStats: Object.entries(regionStats)
				.sort(([,a], [,b]) => b - a)
				.slice(0, 10)
				.map(([region, count]) => ({ region, count })),
			revenueStats: Object.entries(revenueStats)
				.sort(([,a], [,b]) => b - a)
				.map(([revenue, count]) => ({ revenue, count })),
			employeeStats: Object.entries(employeeStats)
				.sort(([,a], [,b]) => b - a)
				.map(([employees, count]) => ({ employees, count })),
		}
	},

	exportCompanies: async () => {
		const companies = await this.getCompanies();
		const headers = [
			'Company Name', 'Industry', 'Revenue', 'Employees', 'Website', 
			'Address', 'City', 'Region', 'Zip Code', 'Phone', 'Fax',
			'Contact Title', 'Contact First Name', 'Contact Last Name', 'Email',
			'NAICS', 'SIC Code'
		];

		const csvContent = [
			headers.join(','),
			...companies.map(c => [
				`"${c.CompanyName || ''}"`,
				`"${c.Industry || ''}"`,
				`"${c.Revenue || ''}"`,
				`"${c.Employees || ''}"`,
				`"${c.Website || ''}"`,
				`"${c.Address || ''}"`,
				`"${c.City || ''}"`,
				`"${c.Region || ''}"`,
				`"${c.ZipCode || ''}"`,
				`"${c.Phone || ''}"`,
				`"${c.Fax || ''}"`,
				`"${c.ContactTitle || ''}"`,
				`"${c.ContactFirstName || ''}"`,
				`"${c.ContactLastName || ''}"`,
				`"${c.Email || ''}"`,
				`"${c.NAICS || ''}"`,
				`"${c.SICCode || ''}"`
			].join(','))
		].join('\n');

		// Create and download CSV file
		const blob = new Blob([csvContent], { type: 'text/csv' });
		const url = window.URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `companies_export_${new Date().toISOString().split('T')[0]}.csv`;
		document.body.appendChild(a);
		a.click();
		document.body.removeChild(a);
		window.URL.revokeObjectURL(url);

		showAlert(`Exported ${companies.length} companies!`, 'success');
	},

	handlePagination: (action) => {
		const currentPage = appsmith.store.currentPage || 1;
		const itemsPerPage = appsmith.store.itemsPerPage || 50;
		const totalCompanies = fetchCompanies.data?.length || 0;
		const totalPages = Math.ceil(totalCompanies / itemsPerPage);

		if (action === 'NEXT' && currentPage < totalPages) {
			storeValue('currentPage', currentPage + 1);
		} else if (action === 'PREV' && currentPage > 1) {
			storeValue('currentPage', currentPage - 1);
		} else if (action === 'FIRST') {
			storeValue('currentPage', 1);
		} else if (action === 'LAST') {
			storeValue('currentPage', totalPages);
		}
	},

	getPaginatedCompanies: () => {
		const companies = this.getCompanies();
		const currentPage = appsmith.store.currentPage || 1;
		const itemsPerPage = appsmith.store.itemsPerPage || 50;
		const startIndex = (currentPage - 1) * itemsPerPage;
		const endIndex = startIndex + itemsPerPage;

		return companies.slice(startIndex, endIndex);
	},

	getPaginationInfo: () => {
		const companies = this.getCompanies();
		const currentPage = appsmith.store.currentPage || 1;
		const itemsPerPage = appsmith.store.itemsPerPage || 50;
		const totalCompanies = companies.length;
		const totalPages = Math.ceil(totalCompanies / itemsPerPage);
		const startIndex = (currentPage - 1) * itemsPerPage + 1;
		const endIndex = Math.min(currentPage * itemsPerPage, totalCompanies);

		return {
			currentPage,
			totalPages,
			totalCompanies,
			startIndex,
			endIndex,
			hasNext: currentPage < totalPages,
			hasPrev: currentPage > 1,
		}
	},

	updateCompany: async () => {
		await updateCompany.run();
		await this.getCompanies();
		closeModal('mdl_editCompany');
		showAlert('Company Updated!', 'success');
	},

	deleteCompany: async () => {
		await deleteCompany.run();
		await this.getCompanies();
		closeModal('mdl_deleteCompany');
		showAlert('Company Deleted!', 'success');
	},

	createNewCompany: async () => {
		await createCompany.run();
		await this.getCompanies();
		closeModal('mdl_newCompany');
		showAlert('Company Created!', 'success');
	},

	sendEmail: () => {
		const selectedCompany = tbl_companies.selectedRow;
		if (!selectedCompany?.Email) {
			return showAlert('No email address available for this company', 'warning');
		}

		const subject = txt_emailSubject.text;
		const body = txt_emailBody.text;

		if (!subject || !body) {
			return showAlert('Please fill in both subject and body', 'warning');
		}

		// Here you would integrate with your email service
		// For now, we'll just show a success message
		showAlert(`Email prepared for ${selectedCompany.CompanyName}`, 'success');
		closeModal('mdl_sendEmail');
	},

	getMapData: () => {
		const companies = this.getCompanies();
		const mapData = companies
			.filter(c => c.City && c.Region)
			.map(c => ({
				company: c.CompanyName,
				city: c.City,
				region: c.Region,
				industry: c.Industry,
				employees: c.Employees,
				revenue: c.Revenue,
				contact: c.ContactFullName,
				email: c.Email,
				phone: c.Phone,
			}));

		return mapData;
	},

	getTopIndustries: () => {
		const companies = this.getCompanies();
		const industryCount = {};
		
		companies.forEach(c => {
			if (c.Industry) {
				industryCount[c.Industry] = (industryCount[c.Industry] || 0) + 1;
			}
		});

		return Object.entries(industryCount)
			.sort(([,a], [,b]) => b - a)
			.slice(0, 10)
			.map(([industry, count]) => ({ industry, count }));
	},

	getTopCities: () => {
		const companies = this.getCompanies();
		const cityCount = {};
		
		companies.forEach(c => {
			if (c.City) {
				cityCount[c.City] = (cityCount[c.City] || 0) + 1;
			}
		});

		return Object.entries(cityCount)
			.sort(([,a], [,b]) => b - a)
			.slice(0, 10)
			.map(([city, count]) => ({ city, count }));
	},

	validateEmail: (email) => {
		const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
		return emailRegex.test(email);
	},

	validatePhone: (phone) => {
		const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
		return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ''));
	},

	formatPhone: (phone) => {
		if (!phone) return '';
		const cleaned = phone.replace(/\D/g, '');
		if (cleaned.length === 10) {
			return `(${cleaned.slice(0,3)}) ${cleaned.slice(3,6)}-${cleaned.slice(6)}`;
		}
		return phone;
	},

	formatCurrency: (amount) => {
		if (!amount) return '';
		return new Intl.NumberFormat('en-US', {
			style: 'currency',
			currency: 'USD'
		}).format(amount);
	},

}