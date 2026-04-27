//Função para carregar os dados do JSON
async function carregarDados() {
	try {
		const response = await fetch("castroPay.json");
		const dados = await response.json();
		renderizarTabela(dados);
	} catch (error) {
		console.error("Erro ao carregar o JSON", error);
	}
}
//Função para criar as linhas da tabela
function renderizarTabela(estabelecimentos) {
	const corpoTabela = document.getElementById("corpo-tabela");
	corpoTabela.innerHTML = ""; //Limpa a tabela antes de renderizar

	estabelecimentos.forEach((item) => {
		//Ignora linhas vazias caso existam no JSON
		if (!item["Nome do Estabelecimento"]) return;
		const linha = document.createElement("tr");

		//Criando as colunas
		linha.innerHTML = `
        <td>${item["Nome do Estabelecimento"]}</td>
        <td>${item["CNPJ"]}</td>
        <td><span class="status-${item["Status do credenciamento"].toLowerCase()}">${item["Status do credenciamento"]}</span></td>
        <td>${item["Valor total"] || "R$ 0,00"}</td>
	    `;
		corpoTabela.appendChild(linha);
	});
}
//Inicia o processo
carregarDados();
