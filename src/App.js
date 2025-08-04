import './App.css';
import React, { useEffect, useState } from 'react';
import * as d3 from 'd3';
import Heatmap from './Heatmap';

const DATA_URL = "https://raw.githubusercontent.com/freeCodeCamp/ProjectReferenceData/master/global-temperature.json";

function App() {

  const [chartData, setChartData] = useState([]);
  const [baseTemperature, setBaseTemperature] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {

    const fetchData = async() => {
      try {
        const response = await d3.json(DATA_URL);
        console.log(response);  //baseTemperature - year - month - variance

        if (response && response.monthlyVariance && response.baseTemperature !== undefined) {
          setChartData(response.monthlyVariance);
          setBaseTemperature(response.baseTemperature);
          setLoading(false);
        } else {
          setError("Estrutura de dados inesperada da API.")
        }
      } catch (error) {
        setError("Não foi possível carregar os dados do gráfico.");
        setLoading(false);
      }  
    };
    fetchData();
  }, []);

  if (loading) {
    return <div id='main'><h2>Carregando dados do gráfico...</h2></div>;
  }

  if (error) {
    return <div id='main'><h2>Erro: {error}</h2></div>;
  }

  if (chartData.length === 0) {
    return <div id='main'><h2>Nenhum dado disponível para o gráfico</h2></div>;
  }

  return (
    <>
      <div id='main'>
        <div id='title'>
          <h1>Montly Global Land-Surface Temperature</h1>
        </div>
        <div id='description'>
          <h2>1753 - 2015: base temperature 8.66ºC</h2>
        </div>
        <div id='heatmap'>
          <Heatmap data={chartData} baseTemperature={baseTemperature} width={1720} height={650} />
        </div>
      </div>
    </>
  );
}

export default App;
