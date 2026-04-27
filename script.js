async function carregarDados() {
	try {
		const response = await fetch("castroPay.json");
		const dados = await response.json();
		console.log("Dados carregados:", dados); // Isso ajuda a debugar se sumir de novo
		processarDados(dados);
	} catch (error) {
		console.error("Erro ao carregar o JSON:", error);
	}
}

function processarDados(estabelecimentos) {
	let totalGeral = 0;
	const listaParaGrafico = [];

	const dadosProcessados = estabelecimentos
		.map((est) => {
			// Verifica se a linha tem nome, se não tiver, ignora (evita linhas vazias do Excel)
			if (
				!est["Nome do Estabelecimento"] ||
				est["Nome do Estabelecimento"].trim() === ""
			)
				return null;

			// Soma garantindo que se o valor for undefined ou string, vire número
			const v5 = (Number(est["Quantidade de tickets (R$ 5,00)"]) || 0) * 5;
			const v10 = (Number(est["Quantidade de tickets (R$ 10,00)"]) || 0) * 10;
			const v15 = (Number(est["Quantidade de tickets (R$ 15,00)"]) || 0) * 15;
			const v20 = (Number(est["Quantidade de tickets (R$ 20,00)"]) || 0) * 20;
			const v25 = (Number(est["Quantidade de tickets (R$ 25,00)"]) || 0) * 25;
			const v30 = (Number(est["Quantidade de tickets (R$ 30,00)"]) || 0) * 30;

			const somaTotal = v5 + v10 + v15 + v20 + v25 + v30;
			totalGeral += somaTotal;

			if (somaTotal > 0) {
				listaParaGrafico.push({
					nome: est["Nome do Estabelecimento"],
					valor: somaTotal,
				});
			}

			return { ...est, valorCalculado: somaTotal };
		})
		.filter(Boolean); // Remove os nulos

	// Atualiza o Card de Total
	document.getElementById("total-geral").innerText = totalGeral.toLocaleString(
		"pt-BR",
		{ style: "currency", currency: "BRL" },
	);

	// Ordenar para o Top 10 e gerar o gráfico
	const top10 = listaParaGrafico.sort((a, b) => b.valor - a.valor).slice(0, 10);
	renderizarGrafico(
		top10.map((i) => i.nome),
		top10.map((i) => i.valor),
	);

	renderizarTabela(dadosProcessados);
}

function renderizarTabela(estabelecimentos) {
	const corpoTabela = document.getElementById("corpo-tabela");
	corpoTabela.innerHTML = "";

	estabelecimentos.forEach((item) => {
		const corStatus =
			item["Status do credenciamento"]?.toLowerCase() === "ok"
				? "bg-success"
				: "bg-warning text-dark";

		const linha = document.createElement("tr");
		linha.innerHTML = `
            <td class="fw-bold">${item["Nome do Estabelecimento"]}</td>
            <td>${item["CNPJ"] || "---"}</td>
            <td><span class="badge ${corStatus}">${(item["Status do credenciamento"] || "Pendente").toUpperCase()}</span></td>
            <td class="text-end fw-bold">${item.valorCalculado.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}</td>
        `;
		corpoTabela.appendChild(linha);
	});
}

function renderizarGrafico(labels, data) {
	const ctx = document.getElementById("graficoPizza").getContext("2d");

	// Destrói gráfico anterior se existir (evita erro ao recarregar)
	if (window.meuGrafico) {
		window.meuGrafico.destroy();
	}

	window.meuGrafico = new Chart(ctx, {
		type: "pie",
		data: {
			labels: labels,
			datasets: [
				{
					data: data,
					backgroundColor: [
						"#007bff",
						"#28a745",
						"#ffc107",
						"#dc3545",
						"#6610f2",
						"#fd7e14",
						"#20c997",
						"#0dcaf0",
						"#6c757d",
						"#212529",
					],
				},
			],
		},
		options: {
			responsive: true,
			plugins: {
				legend: { position: "right" },
				title: { display: true, text: "Top 10 Faturamentos" },
			},
		},
	});
}

carregarDados();
